import 'dart:io' show Platform;
import 'dart:math' as math;
import 'dart:typed_data';
import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// 100% Offline Sound, Music & Vibration Manager.
/// Generates in-memory PCM WAV audio buffers procedurally so the game never
/// needs internet or external server downloads on any platform.
class SoundManager extends ChangeNotifier {
  static const String _keyVolume = 'master_volume_v1';
  static const String _keySfx = 'sfx_enabled_v1';
  static const String _keyMusic = 'music_enabled_v1';
  static const String _keyVibration = 'vibration_enabled_v1';
  static const String _keyCrushEffect = 'crush_effect_enabled_v1';

  int _volume = 80; // 0 to 100
  bool _sfxEnabled = true;
  bool _musicEnabled = true;
  bool _vibrationEnabled = true;
  bool _crushEffectEnabled = true;

  final AudioPlayer _musicPlayer = AudioPlayer();
  final AudioPlayer _sfxPlayer = AudioPlayer();

  late final Uint8List _bgMusicWav;
  late final Uint8List _clickWav;
  late final Uint8List _swapWav;
  late final Uint8List _crushWav;
  late final Uint8List _winWav;

  int get volume => _volume;
  bool get sfxEnabled => _sfxEnabled;
  bool get musicEnabled => _musicEnabled;
  bool get vibrationEnabled => _vibrationEnabled;
  bool get crushEffectEnabled => _crushEffectEnabled;

  /// True only on Mobile (Android / iOS). On Windows PC, returns false so
  /// Vibration is automatically disabled/hidden in Settings.
  bool get isVibrationSupported {
    if (kIsWeb) return false;
    return Platform.isAndroid || Platform.isIOS;
  }

  double get _normalizedVolume => (_volume.clamp(0, 100)) / 100.0;

  Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    _volume = prefs.getInt(_keyVolume) ?? 80;
    _sfxEnabled = prefs.getBool(_keySfx) ?? true;
    _musicEnabled = prefs.getBool(_keyMusic) ?? true;
    _vibrationEnabled = prefs.getBool(_keyVibration) ?? true;
    _crushEffectEnabled = prefs.getBool(_keyCrushEffect) ?? true;

    // Synthesize 100% offline WAV buffers in RAM
    _bgMusicWav = _generateAmbientRaagLoopWav();
    _clickWav = _generateToneBurstWav(freqStart: 660, freqEnd: 880, durationSec: 0.06);
    _swapWav = _generateToneBurstWav(freqStart: 360, freqEnd: 540, durationSec: 0.11);
    _crushWav = _generateChordBurstWav([523.25, 659.25, 783.99, 1046.5], 0.22);
    _winWav = _generateChordBurstWav([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.65);

    // Continuous loop configuration for Background Music
    await _musicPlayer.setReleaseMode(ReleaseMode.loop);
    await _applyMusicState();
    notifyListeners();
  }

  Future<void> setVolume(int newVolume) async {
    _volume = newVolume.clamp(0, 100);
    await _musicPlayer.setVolume(_normalizedVolume * 0.55);
    await _sfxPlayer.setVolume(_normalizedVolume);
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_keyVolume, _volume);
  }

  Future<void> setSfxEnabled(bool value) async {
    _sfxEnabled = value;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_keySfx, value);
    if (value) playClick();
  }

  Future<void> setMusicEnabled(bool value) async {
    _musicEnabled = value;
    await _applyMusicState();
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_keyMusic, value);
  }

  Future<void> setVibrationEnabled(bool value) async {
    if (!isVibrationSupported) return;
    _vibrationEnabled = value;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_keyVibration, value);
    if (value) triggerCrushVibration();
  }

  Future<void> setCrushEffectEnabled(bool value) async {
    _crushEffectEnabled = value;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_keyCrushEffect, value);
  }

  Future<void> _applyMusicState() async {
    if (_musicEnabled && _volume > 0) {
      await _musicPlayer.setVolume(_normalizedVolume * 0.55);
      if (_musicPlayer.state != PlayerState.playing) {
        await _musicPlayer.play(BytesSource(_bgMusicWav));
      }
    } else {
      await _musicPlayer.pause();
    }
  }

  Future<void> playClick() async {
    if (!_sfxEnabled || _volume == 0) return;
    await _sfxPlayer.setVolume(_normalizedVolume * 0.75);
    await _sfxPlayer.play(BytesSource(_clickWav));
  }

  Future<void> playSwap() async {
    if (!_sfxEnabled || _volume == 0) return;
    await _sfxPlayer.setVolume(_normalizedVolume * 0.85);
    await _sfxPlayer.play(BytesSource(_swapWav));
  }

  Future<void> playCrush({int combo = 1}) async {
    if (_sfxEnabled && _volume > 0) {
      await _sfxPlayer.setVolume(_normalizedVolume);
      await _sfxPlayer.play(BytesSource(_crushWav));
    }
    triggerCrushVibration();
  }

  Future<void> playWin() async {
    if (!_sfxEnabled || _volume == 0) return;
    await _sfxPlayer.setVolume(_normalizedVolume);
    await _sfxPlayer.play(BytesSource(_winWav));
  }

  void triggerCrushVibration() {
    if (!isVibrationSupported || !_vibrationEnabled) return;
    HapticFeedback.mediumImpact();
  }

  /// Generates a seamless 8-second Pakistani Santoor-inspired pentatonic loop WAV.
  Uint8List _generateAmbientRaagLoopWav() {
    const int sampleRate = 22050;
    const double duration = 8.0;
    final int numSamples = (sampleRate * duration).toInt();
    final List<double> melodyNotes = [
      261.63, 293.66, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66,
      329.63, 392.00, 440.00, 523.25, 440.00, 392.00, 329.63, 261.63,
    ];
    final Float64List pcm = Float64List(numSamples);
    final double stepDuration = duration / melodyNotes.length;

    for (int i = 0; i < numSamples; i++) {
      final double t = i / sampleRate;
      final int noteIdx = (t / stepDuration).floor() % melodyNotes.length;
      final double localT = t - (noteIdx * stepDuration);
      final double freq = melodyNotes[noteIdx];

      // Plucked santoor envelope + soft tanpura C-G drone
      final double env = math.exp(-localT * 4.2);
      final double pluck = (math.sin(2 * math.pi * freq * localT) * 0.65 +
              math.sin(2 * math.pi * freq * 2.0 * localT) * 0.25) *
          env;
      final double drone = math.sin(2 * math.pi * 130.81 * t) * 0.14 +
          math.sin(2 * math.pi * 196.00 * t) * 0.10;
      pcm[i] = (pluck * 0.45 + drone).clamp(-0.95, 0.95);
    }
    return _encodePcm16Wav(pcm, sampleRate);
  }

  Uint8List _generateToneBurstWav({
    required double freqStart,
    required double freqEnd,
    required double durationSec,
  }) {
    const int sampleRate = 22050;
    final int numSamples = (sampleRate * durationSec).toInt();
    final Float64List pcm = Float64List(numSamples);
    double phase = 0;
    for (int i = 0; i < numSamples; i++) {
      final double progress = i / numSamples;
      final double freq = freqStart + (freqEnd - freqStart) * progress;
      phase += (2 * math.pi * freq) / sampleRate;
      final double env = (1.0 - progress) * (1.0 - progress);
      pcm[i] = math.sin(phase) * env * 0.8;
    }
    return _encodePcm16Wav(pcm, sampleRate);
  }

  Uint8List _generateChordBurstWav(List<double> freqs, double durationSec) {
    const int sampleRate = 22050;
    final int numSamples = (sampleRate * durationSec).toInt();
    final Float64List pcm = Float64List(numSamples);
    for (int i = 0; i < numSamples; i++) {
      final double t = i / sampleRate;
      final double env = math.exp(-t * 6.5);
      double sum = 0;
      for (final f in freqs) {
        sum += math.sin(2 * math.pi * f * t);
      }
      pcm[i] = (sum / freqs.length) * env * 0.85;
    }
    return _encodePcm16Wav(pcm, sampleRate);
  }

  Uint8List _encodePcm16Wav(Float64List samples, int sampleRate) {
    final int dataSize = samples.length * 2;
    final ByteData buffer = ByteData(44 + dataSize);
    void writeAscii(int offset, String text) {
      for (int i = 0; i < text.length; i++) {
        buffer.setUint8(offset + i, text.codeUnitAt(i));
      }
    }

    writeAscii(0, 'RIFF');
    buffer.setUint32(4, 36 + dataSize, Endian.little);
    writeAscii(8, 'WAVE');
    writeAscii(12, 'fmt ');
    buffer.setUint32(16, 16, Endian.little);
    buffer.setUint16(20, 1, Endian.little); // PCM
    buffer.setUint16(22, 1, Endian.little); // Mono
    buffer.setUint32(24, sampleRate, Endian.little);
    buffer.setUint32(28, sampleRate * 2, Endian.little);
    buffer.setUint16(32, 2, Endian.little);
    buffer.setUint16(34, 16, Endian.little);
    writeAscii(36, 'data');
    buffer.setUint32(40, dataSize, Endian.little);

    for (int i = 0; i < samples.length; i++) {
      final int s = (samples[i].clamp(-1.0, 1.0) * 32767).round();
      buffer.setInt16(44 + i * 2, s, Endian.little);
    }
    return buffer.buffer.asUint8List();
  }

  @override
  void dispose() {
    _musicPlayer.dispose();
    _sfxPlayer.dispose();
    super.dispose();
  }
}
