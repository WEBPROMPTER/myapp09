import 'dart:io' show Platform;
import 'package:device_info_plus/device_info_plus.dart';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// All 6 required graphics tiers from Very Low (Android 5.0 safe) to Ultra HD.
enum GraphicsQuality {
  veryLow,
  low,
  medium,
  high,
  ultra,
  ultraHd,
}

class GraphicsManager extends ChangeNotifier {
  static const String _prefKey = 'selected_graphics_quality_v1';

  GraphicsQuality _quality = GraphicsQuality.high;
  GraphicsQuality get quality => _quality;

  int _detectedAndroidSdk = 0;
  int get detectedAndroidSdk => _detectedAndroidSdk;

  /// Initializes graphics quality: uses saved user preference if available;
  /// otherwise auto-detects device OS version (Android 5.0 API 21 -> Android 17+ API 36+).
  Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    final saved = prefs.getString(_prefKey);

    if (!kIsWeb && Platform.isAndroid) {
      try {
        final androidInfo = await DeviceInfoPlugin().androidInfo;
        _detectedAndroidSdk = androidInfo.version.sdkInt;
      } catch (_) {
        _detectedAndroidSdk = 21; // Safe fallback for legacy Android
      }
    }

    if (saved != null) {
      for (final q in GraphicsQuality.values) {
        if (q.name == saved) {
          _quality = q;
          notifyListeners();
          return;
        }
      }
    }

    // Auto-select optimal graphics preset on first launch:
    if (!kIsWeb && Platform.isAndroid) {
      if (_detectedAndroidSdk <= 25) {
        // Android 5.0 Lollipop (21), 6.0 Marshmallow (23), 7.0/7.1 Nougat (24/25)
        // Automatically run in Very Low Graphics mode with zero heavy animations!
        _quality = GraphicsQuality.veryLow;
      } else if (_detectedAndroidSdk <= 28) {
        // Android 8.0 - 9.0
        _quality = GraphicsQuality.low;
      } else if (_detectedAndroidSdk <= 32) {
        // Android 10 - 12L
        _quality = GraphicsQuality.medium;
      } else if (_detectedAndroidSdk == 33) {
        // Android 13
        _quality = GraphicsQuality.high;
      } else {
        // Android 14 (34), 15 (35), 16, 17 (36), 18, 19, 20+
        _quality = GraphicsQuality.ultra;
      }
    } else if (!kIsWeb && Platform.isWindows) {
      // High-end Windows PC default
      _quality = GraphicsQuality.ultra;
    } else {
      _quality = GraphicsQuality.high;
    }

    notifyListeners();
  }

  /// Immediately updates graphics quality across Flame engine and UI.
  Future<void> setQuality(GraphicsQuality newQuality) async {
    if (_quality == newQuality) return;
    _quality = newQuality;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_prefKey, newQuality.name);
  }

  String labelKeyFor(GraphicsQuality q) {
    switch (q) {
      case GraphicsQuality.veryLow:
        return 'gfxVeryLow';
      case GraphicsQuality.low:
        return 'gfxLow';
      case GraphicsQuality.medium:
        return 'gfxMedium';
      case GraphicsQuality.high:
        return 'gfxHigh';
      case GraphicsQuality.ultra:
        return 'gfxUltra';
      case GraphicsQuality.ultraHd:
        return 'gfxUltraHd';
    }
  }

  // Live rendering flags consumed by game_board.dart on every frame:
  bool get enableGradients => _quality.index >= GraphicsQuality.low.index;
  bool get enableBevels => _quality.index >= GraphicsQuality.medium.index;
  bool get enableShadows => _quality.index >= GraphicsQuality.high.index;
  bool get enableGlow => _quality.index >= GraphicsQuality.ultra.index;
  bool get enableUltraSpecular => _quality == GraphicsQuality.ultraHd;

  /// On Very Low (Android 5.0), disable heavy transition tweens for zero lag.
  double get swapSpeed => _quality == GraphicsQuality.veryLow ? 14.0 : 8.5;
  double get fallGravity => _quality == GraphicsQuality.veryLow ? 22.0 : 13.5;

  /// Particle count per crushed tile when Crush Effect is ON.
  int get particlesPerTile {
    switch (_quality) {
      case GraphicsQuality.veryLow:
        return 3;
      case GraphicsQuality.low:
        return 5;
      case GraphicsQuality.medium:
        return 8;
      case GraphicsQuality.high:
        return 12;
      case GraphicsQuality.ultra:
        return 18;
      case GraphicsQuality.ultraHd:
        return 24;
    }
  }
}
