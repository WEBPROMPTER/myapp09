/**
 * 100% Offline Procedural Sound, Continuous Looping Music & Vibration Engine.
 * Requires zero MP3/WAV files and zero internet access.
 */
class OfflineSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private droneOscA: OscillatorNode | null = null;
  private droneOscB: OscillatorNode | null = null;
  private musicTimerId: number | null = null;
  private noteStep = 0;

  private volume = 80; // 0..100
  private sfxEnabled = true;
  private musicEnabled = true;
  private vibrationEnabled = true;
  private unlockBound = false;

  // Pleasant Bhupali / Khamaj Pentatonic-inspired Santoor scale (Hz)
  private readonly melodyPattern = [
    261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0,
    329.63, 392.0, 329.63, 293.66, 261.63, 329.63, 392.0, 293.66,
    261.63, 293.66, 392.0, 440.0, 523.25, 587.33, 523.25, 440.0,
    392.0, 329.63, 293.66, 329.63, 261.63, 196.0, 220.0, 261.63,
  ];

  public isVibrationSupportedOnDevice(): boolean {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent || '';
    const isMobileUA = /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(ua);
    const hasVibrateApi = typeof navigator.vibrate === 'function';
    return isMobileUA && hasVibrateApi;
  }

  public init(config: {
    volume: number;
    sfxEnabled: boolean;
    musicEnabled: boolean;
    vibrationEnabled: boolean;
  }): void {
    this.volume = config.volume;
    this.sfxEnabled = config.sfxEnabled;
    this.musicEnabled = config.musicEnabled;
    this.vibrationEnabled = config.vibrationEnabled;

    this.bindAutoUnlock();
    // Attempt immediate start (succeeds immediately in WebViews / Electron / unlocked tabs,
    // and seamlessly resumes on first pointer/key event in strict desktop browsers).
    this.ensureContextAndSyncMusic();
  }

  private bindAutoUnlock(): void {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;

    const unlock = () => {
      this.ensureContextAndSyncMusic();
      if (this.ctx && this.ctx.state === 'running') {
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);
        window.removeEventListener('touchstart', unlock);
      }
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.syncGainLevels();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Will resume on first user interaction via unlock listener
      });
    }
    return this.ctx;
  }

  private ensureContextAndSyncMusic(): void {
    this.ensureContext();
    this.syncGainLevels();
    if (this.musicEnabled) {
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
  }

  private syncGainLevels(): void {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const norm = Math.max(0, Math.min(100, this.volume)) / 100;
    this.masterGain.gain.setTargetAtTime(norm, now, 0.02);
    this.musicGain.gain.setTargetAtTime(this.musicEnabled ? 0.34 : 0.0, now, 0.04);
    this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? 0.85 : 0.0, now, 0.02);
  }

  public updateSettings(config: {
    volume: number;
    sfxEnabled: boolean;
    musicEnabled: boolean;
    vibrationEnabled: boolean;
  }): void {
    this.volume = config.volume;
    this.sfxEnabled = config.sfxEnabled;
    this.musicEnabled = config.musicEnabled;
    this.vibrationEnabled = config.vibrationEnabled;
    this.ensureContextAndSyncMusic();
  }

  private startMusicLoop(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;

    // Start warm continuous Tanpura C-G harmonic pad if not running
    if (!this.droneOscA) {
      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.07;
      droneGain.connect(this.musicGain);

      this.droneOscA = ctx.createOscillator();
      this.droneOscA.type = 'sine';
      this.droneOscA.frequency.value = 130.81; // C3
      this.droneOscA.connect(droneGain);
      this.droneOscA.start();

      this.droneOscB = ctx.createOscillator();
      this.droneOscB.type = 'triangle';
      this.droneOscB.frequency.value = 196.0; // G3
      const fifthGain = ctx.createGain();
      fifthGain.gain.value = 0.035;
      this.droneOscB.connect(fifthGain);
      fifthGain.connect(this.musicGain);
      this.droneOscB.start();
    }

    // Continuous never-ending Santoor melody loop
    if (this.musicTimerId === null) {
      this.playSingleMelodyNote();
      this.musicTimerId = window.setInterval(() => {
        if (!this.musicEnabled || this.volume <= 0) return;
        this.playSingleMelodyNote();
      }, 430);
    }
  }

  private playSingleMelodyNote(): void {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const freq = this.melodyPattern[this.noteStep % this.melodyPattern.length];
    this.noteStep = (this.noteStep + 1) % this.melodyPattern.length;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.value = 0.22;

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.22, now + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0008, now + 0.72);

    osc.connect(env);
    overtone.connect(overtoneGain);
    overtoneGain.connect(env);
    env.connect(this.musicGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 0.75);
    overtone.stop(now + 0.75);
  }

  private stopMusicLoop(): void {
    if (this.musicTimerId !== null) {
      clearInterval(this.musicTimerId);
      this.musicTimerId = null;
    }
    if (this.droneOscA) {
      try {
        this.droneOscA.stop();
        this.droneOscA.disconnect();
      } catch {
        // Ignore already stopped oscillator
      }
      this.droneOscA = null;
    }
    if (this.droneOscB) {
      try {
        this.droneOscB.stop();
        this.droneOscB.disconnect();
      } catch {
        // Ignore
      }
      this.droneOscB = null;
    }
  }

  public playClick(): void {
    if (!this.sfxEnabled || this.volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.055);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  public playSwap(): void {
    if (!this.sfxEnabled || this.volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(330, now);
    osc.frequency.exponentialRampToValueAtTime(560, now + 0.11);

    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.125);
  }

  public playInvalidSwap(): void {
    if (!this.sfxEnabled || this.volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.14);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playCrush(combo = 1, matchSize = 3): void {
    // Trigger mobile vibration if enabled & supported
    if (this.vibrationEnabled && this.isVibrationSupportedOnDevice()) {
      try {
        navigator.vibrate(Math.min(90, 32 + combo * 12));
      } catch {
        // Ignore vibration permission restrictions
      }
    }

    if (!this.sfxEnabled || this.volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const pitchFactor = Math.pow(1.06, Math.min(10, combo - 1));
    const chord =
      matchSize >= 4
        ? [523.25, 659.25, 783.99, 1046.5]
        : [440.0, 554.37, 659.25];

    chord.forEach((baseFreq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.025;
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(baseFreq * pitchFactor, start);
      osc.frequency.exponentialRampToValueAtTime(
        baseFreq * pitchFactor * 1.18,
        start + 0.22
      );

      gain.gain.setValueAtTime(0.2, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  }

  public playWin(): void {
    if (!this.sfxEnabled || this.volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + i * 0.085;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.26, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.46);
    });
  }

  public playGameOver(): void {
    if (!this.sfxEnabled || this.volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const notes = [392.0, 349.23, 329.63, 261.63];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + i * 0.12;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }
}

export const soundManager = new OfflineSoundEngine();
