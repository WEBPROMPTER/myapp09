# Jewels of Mehran — Flutter + Flame Complete Build Guide

100% Offline Single-Codebase Match-3 Game for **Android 5.0 (API 21) to Android 17+ (API 36+)**, **Windows PC**, **iOS**, and **Web**.

---

## 1. Project File Structure

Place the downloaded files in a fresh Flutter project folder:

```text
jewels_of_mehran/
├── pubspec.yaml
├── android/
│   └── app/
│       └── build.gradle          # minSdkVersion 21 -> compileSdk/targetSdk 36+
└── lib/
    ├── main.dart                 # Entry point, Home Screen, HUD & App Routing
    ├── game_board.dart           # Flame Engine 8x8 Pakistani Match-3 Board
    ├── settings.dart             # Full Settings, Resolution & Language Screens
    ├── resolution_manager.dart   # 8 Resolutions (1280x1024 5:4 Default), zero black bars
    ├── language_manager.dart     # 5 Pure Languages (EN, UR, ZH, AR, HI — NO MIX)
    ├── sound_manager.dart        # 100% Offline In-Memory WAV Music Loop + SFX + Vibration
    └── graphics_manager.dart     # Auto Android 5.0..17+ Quality (Very Low -> Ultra HD)
```

---

## 2. Initial Setup (One Time)

1. Install **Flutter SDK (3.22+ / 3.27+)** and ensure `flutter doctor` passes.
2. Create the platform scaffolding if starting from an empty folder:
   ```bash
   flutter create --platforms=android,ios,windows,web jewels_of_mehran
   cd jewels_of_mehran
   ```
3. Copy `pubspec.yaml`, `android/app/build.gradle`, and all 7 files inside `lib/` into the project.
4. Fetch dependencies once (after building, the game requires **zero internet** forever):
   ```bash
   flutter pub get
   ```

---

## 3. Run & Build on Windows PC (1280x1024 5:4 Default + Mouse Controls)

1. Enable Windows Desktop developer support:
   ```bash
   flutter config --enable-windows-desktop
   ```
2. Run directly on Windows PC:
   ```bash
   flutter run -d windows
   ```
3. Build standalone offline Windows `.exe` release folder:
   ```bash
   flutter build windows --release
   ```
   Your offline PC game is generated at:
   `build/windows/x64/runner/Release/jewels_of_mehran.exe`

---

## 4. Run & Build APK for Android 5.0 (API 21) to Android 17 (API 36) & Future Android 18–20+

### AndroidManifest.xml Offline & Vibration Check
In `android/app/src/main/AndroidManifest.xml`:
- Add vibration permission for crush haptics:
  ```xml
  <uses-permission android:name="android.permission.VIBRATE"/>
  ```
- Remove `<uses-permission android:name="android.permission.INTERNET"/>` in release if desired — the game runs **100% offline** with zero network calls!

### Automatic Old-Phone vs New-Phone Performance
- **Android 5.0 (API 21), 6.0 (API 23), 7.0 (API 24/25)**: `GraphicsManager` automatically detects `sdkInt <= 25` on first launch and activates **Very Low** mode (no heavy shaders, no blurs, lightweight flat vector geometry) so old phones run smoothly without lag or memory crashes.
- **Android 14, 15, 16, 17 (API 34–36) & Android 18, 19, 20+**: `GraphicsManager` automatically activates **Ultra** quality, and `build.gradle` uses `Math.max(36, flutter.targetSdkVersion)` for automatic forward compatibility.

### Run on Connected Android Phone:
```bash
flutter run -d android
```

### Build Universal Offline APK (Works on 32-bit armeabi-v7a Android 5.0 AND 64-bit arm64-v8a Android 17+):
```bash
flutter build apk --release
```
Output APK: `build/app/outputs/flutter-apk/app-release.apk`

### Build Lightweight Split APKs (Smallest size for old Android 5.0 phones):
```bash
flutter build apk --split-per-abi --release
```
- `app-armeabi-v7a-release.apk` -> Best for older 32-bit Android 5.0 / 6.0 / 7.0 phones.
- `app-arm64-v8a-release.apk` -> Best for modern 64-bit Android 8.0 through Android 17, 18, 19, 20+.
