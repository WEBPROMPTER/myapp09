import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Represents one selectable target resolution in Settings.
class GameResolution {
  final String id;
  final String labelKey;
  final int width;
  final int height;
  final bool isDefault;

  const GameResolution({
    required this.id,
    required this.labelKey,
    required this.width,
    required this.height,
    this.isDefault = false,
  });

  double get aspectRatio => width / height;
  bool get isSquareLike => aspectRatio <= 1.35; // Covers 5:4 (1.25) & 4:3 (1.33)
}

/// Manages game resolution selection and zero-black-bar responsive scaling
/// across 5:4 square screens (1280x1024 Default), 16:9 widescreen, and mobile.
class ResolutionManager extends ChangeNotifier {
  static const String _prefKey = 'selected_game_resolution_v1';

  static const List<GameResolution> supportedResolutions = [
    GameResolution(
      id: '640x480',
      labelKey: 'res_640x480',
      width: 640,
      height: 480,
    ),
    GameResolution(
      id: '800x600',
      labelKey: 'res_800x600',
      width: 800,
      height: 600,
    ),
    GameResolution(
      id: '1280x720',
      labelKey: 'res_1280x720',
      width: 1280,
      height: 720,
    ),
    GameResolution(
      id: '1280x1024',
      labelKey: 'res_1280x1024',
      width: 1280,
      height: 1024,
      isDefault: true, // DEFAULT: 5:4 Square PC Screen
    ),
    GameResolution(
      id: '1366x768',
      labelKey: 'res_1366x768',
      width: 1366,
      height: 768,
    ),
    GameResolution(
      id: '1920x1080',
      labelKey: 'res_1920x1080',
      width: 1920,
      height: 1080,
    ),
    GameResolution(
      id: '2560x1440',
      labelKey: 'res_2560x1440',
      width: 2560,
      height: 1440,
    ),
    GameResolution(
      id: '3840x2160',
      labelKey: 'res_3840x2160',
      width: 3840,
      height: 2160,
    ),
  ];

  // Default to 1280 x 1024 (5:4 Square Screen)
  GameResolution _current = supportedResolutions[3];
  GameResolution get current => _current;

  Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    final savedId = prefs.getString(_prefKey);
    if (savedId != null) {
      for (final res in supportedResolutions) {
        if (res.id == savedId) {
          _current = res;
          break;
        }
      }
    }
    notifyListeners();
  }

  Future<void> setResolution(GameResolution resolution) async {
    if (_current.id == resolution.id) return;
    _current = resolution;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_prefKey, resolution.id);
  }

  /// Computes a UI scale factor from the chosen logical resolution & actual
  /// screen constraints so there are NEVER black bars and NO UI clipping on
  /// either 5:4 (1280x1024) or 16:9 widescreens or compact Android 5.0 phones.
  double computeUiScale(Size physicalScreen) {
    final shortest = physicalScreen.shortestSide;
    final resFactor = (_current.height / 1024.0).clamp(0.72, 1.35);
    final screenFactor = (shortest / 720.0).clamp(0.68, 1.30);
    return (screenFactor * 0.75 + resFactor * 0.25).clamp(0.70, 1.25);
  }

  /// Computes the exact square pixel size for the 8x8 Match-3 board so it fits
  /// cleanly alongside or beneath the HUD without ever overflowing.
  double computeBoardSize(Size screenSize, {required bool sideBySideHud}) {
    if (sideBySideHud) {
      final availW = screenSize.width * 0.64;
      final availH = screenSize.height * 0.90;
      return availW < availH ? availW : availH;
    } else {
      final availW = screenSize.width * 0.94;
      final availH = screenSize.height * 0.72;
      return availW < availH ? availW : availH;
    }
  }
}
