(function () {
  window.Mehran = window.Mehran || {};

  var MELODY = [
    261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0,
    329.63, 392.0, 329.63, 293.66, 261.63, 329.63, 392.0, 293.66,
    261.63, 293.66, 392.0, 440.0, 523.25, 587.33, 523.25, 440.0,
    392.0, 329.63, 293.66, 329.63, 261.63, 196.0, 220.0, 261.63
  ];

  var ctx = null;
  var masterGain = null;
  var musicGain = null;
  var sfxGain = null;
  var droneA = null;
  var droneB = null;
  var loopId = null;
  var stepIdx = 0;

  var state = {
    volume: 80,
    sfx: true,
    music: true,
    vibration: true
  };

  function isVibrationSupported() {
    if (typeof navigator === 'undefined') return false;
    var ua = navigator.userAgent || '';
    return /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(ua) && typeof navigator.vibrate === 'function';
  }

  function ensureAudio() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      musicGain = ctx.createGain();
      sfxGain = ctx.createGain();
      musicGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(ctx.destination);
      applyVolumes();
    }
    if (ctx.state === 'suspended') {
      try { ctx.resume(); } catch (e) {}
    }
    return ctx;
  }

  function applyVolumes() {
    if (!ctx || !masterGain) return;
    var norm = Math.max(0, Math.min(100, state.volume)) / 100;
    masterGain.gain.value = norm;
    musicGain.gain.value = state.music ? 0.34 : 0;
    sfxGain.gain.value = state.sfx ? 0.85 : 0;
  }

  function playSantoorStep() {
    if (!ctx || ctx.state !== 'running' || !state.music || state.volume <= 0) return;
    var now = ctx.currentTime;
    var freq = MELODY[stepIdx % MELODY.length];
    stepIdx = (stepIdx + 1) % MELODY.length;

    var osc = ctx.createOscillator();
    var env = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.22, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.68);

    osc.connect(env);
    env.connect(musicGain);
    osc.start(now);
    osc.stop(now + 0.7);
  }

  function syncMusicLoop() {
    var ac = ensureAudio();
    applyVolumes();
    if (state.music && ac) {
      if (!droneA) {
        var dg = ac.createGain();
        dg.gain.value = 0.06;
        dg.connect(musicGain);

        droneA = ac.createOscillator();
        droneA.type = 'sine';
        droneA.frequency.value = 130.81;
        droneA.connect(dg);
        droneA.start();

        droneB = ac.createOscillator();
        droneB.type = 'triangle';
        droneB.frequency.value = 196.0;
        droneB.connect(dg);
        droneB.start();
      }
      if (loopId === null) {
        playSantoorStep();
        loopId = window.setInterval(playSantoorStep, 430);
      }
    } else {
      if (loopId !== null) {
        clearInterval(loopId);
        loopId = null;
      }
      if (droneA) { try { droneA.stop(); } catch (e) {} droneA = null; }
      if (droneB) { try { droneB.stop(); } catch (e) {} droneB = null; }
    }
  }

  function bindAutoUnlock() {
    var unlock = function () {
      syncMusicLoop();
      if (ctx && ctx.state === 'running') {
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('touchstart', unlock);
        window.removeEventListener('keydown', unlock);
      }
    };
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('touchstart', unlock, true);
    window.addEventListener('keydown', unlock, true);
  }

  bindAutoUnlock();

  window.Mehran.SoundManager = {
    isVibrationSupported: isVibrationSupported,
    configure: function (cfg) {
      state.volume = cfg.volume;
      state.sfx = cfg.sfxEnabled;
      state.music = cfg.musicEnabled;
      state.vibration = cfg.vibration;
      syncMusicLoop();
    },
    playClick: function () {
      if (!state.sfx || state.volume <= 0) return;
      var ac = ensureAudio();
      if (!ac) return;
      var now = ac.currentTime;
      var osc = ac.createOscillator();
      var g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(900, now + 0.055);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.065);
    },
    playSwap: function () {
      if (!state.sfx || state.volume <= 0) return;
      var ac = ensureAudio();
      if (!ac) return;
      var now = ac.currentTime;
      var osc = ac.createOscillator();
      var g = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(550, now + 0.11);
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.125);
    },
    playCrush: function (combo) {
      if (state.vibration && isVibrationSupported()) {
        try { navigator.vibrate(Math.min(85, 32 + (combo || 1) * 12)); } catch (e) {}
      }
      if (!state.sfx || state.volume <= 0) return;
      var ac = ensureAudio();
      if (!ac) return;
      var now = ac.currentTime;
      var mult = Math.pow(1.06, Math.min(8, (combo || 1) - 1));
      var notes = [440, 554.37, 659.25, 880];
      for (var i = 0; i < notes.length; i++) {
        var osc = ac.createOscillator();
        var g = ac.createGain();
        var t = now + i * 0.024;
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(notes[i] * mult, t);
        g.gain.setValueAtTime(0.18, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        osc.connect(g);
        g.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 0.25);
      }
    },
    playWin: function () {
      if (!state.sfx || state.volume <= 0) return;
      var ac = ensureAudio();
      if (!ac) return;
      var now = ac.currentTime;
      var notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      for (var i = 0; i < notes.length; i++) {
        var osc = ac.createOscillator();
        var g = ac.createGain();
        var t = now + i * 0.085;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(notes[i], t);
        g.gain.setValueAtTime(0.25, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        osc.connect(g);
        g.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 0.44);
      }
    }
  };
})();
