# Jewels of Mehran — Super Easy VS Code Guide (HTML5 + CSS3 + JavaScript)
**Contact Number in Main Menu:** `03451273905`

Assalam-o-Alaikum! Yeh poori game ab **Dart / Flutter ke baghair**, sab se aasan aur mashhoor language **Pure HTML5 + CSS3 + JavaScript** main likhi gayi hai taake aap ko **Environment Variables (`PATH`, `JAVA_HOME`, `ANDROID_HOME`, Flutter Doctor, C++ Workload)** ka koi masla na aaye!

## SAB SE AASAN ZERO-INSTALL WINDOWS APPLICATION (NO NODE / NO SDK / NO PATH!)
Download modal main **Zero-Install Windows App (.zip)** par click karen:
1. ZIP ko Extract karen.
2. `Jewels_of_Mehran.html` aur `PLAY_WINDOWS_APP.bat` ko ek hi folder main rehne den.
3. Sirf **`PLAY_WINDOWS_APP.bat`** double-click karen.

Yeh launcher khud Windows 10/11 ke built-in **Microsoft Edge** ko `--app` mode main kholta hai: dedicated game window, no address bar, modern JavaScript, audio, full offline play. **Node.js, Electron, Visual Studio, Flutter aur Environment Variables ki koi zaroorat nahi.** Agar Edge na mile to Chrome/default browser fallback bhi included hai.

## SAB SE AASAN ANDROID APK (NO ANDROID STUDIO / NO FLUTTER / NO JAVA_HOME)
**Important honesty:** APK compile karne ke liye kahin na kahin Android build tools chahiye hote hain; lekin aap ko unhein apne PC par install ya PATH main set karne ki zaroorat nahi. In 2 tareeqon main se koi aik use karen:

### Option 1 — Free Offline Website 2 APK Builder (recommended for no local environment)
1. Download modal se **Single HTML Game File** ya **Easy VS Code Project ZIP** download karen.
2. Chhote free **Website 2 APK Builder** main **Local HTML Website** choose karen.
3. Project ka **`www`** folder select karen (index file `index.html`) ya single standalone HTML use karen.
4. App name **Jewels of Mehran**, orientation **Auto/Sensor**, aur offline/local content enable rakhen.
5. **Generate APK** dabayen. Is tool ka apna bundled build environment hota hai; Android Studio, Flutter, Gradle PATH, `JAVA_HOME` ya `ANDROID_HOME` manually set nahi karna.

### Option 2 — Online HTML-to-APK Cloud Builder (nothing installed locally)
Kisi reputable HTML-to-APK online builder main `www` ZIP upload kar ke **offline HTML package / local files** choose karen. Cloud build ke waqt internet chahiye hoga; install ke baad aapki game ka code aur audio phir bhi 100% offline hain. **Free tiers ki terms badal sakti hain:** APK install karne se pehle "ads / watermark / offline packaging" settings zaroor check karen. Agar free service ads inject karti ho to Option 1 use karen — game ka original code khud koi ads ya network call nahi karta.

---

## Folder Ki Files (Clean Separate JS Files for VS Code)
```text
jewels_of_mehran_easy_js/
├── www/
│   ├── index.html                 # Main Game HTML Entry (Double-click kar ke bhi PC par chalti hai!)
│   ├── css/
│   │   └── style.css              # Responsive 5:4 (1280x1024 Default) & 16:9 UI Design
│   └── js/
│       ├── language_manager.js    # 5 Pure Languages (EN, UR, ZH, AR, HI) + Contact: 03451273905
│       ├── resolution_manager.js  # 8 Resolutions (1280x1024 5:4 Default), Zero Black Bars
│       ├── graphics_manager.js    # Auto Android 5.0..17+ Quality (Very Low -> Ultra HD)
│       ├── sound_manager.js       # 100% Offline Santoor Music Loop + SFX + Vibration
│       ├── game_board.js          # 8x8 Pakistani Match-3 Board (Mango, Moon, Star, Gem, Flower, Diamond)
│       └── main.js                # Home Menu (with 03451273905), Settings, Pause, Win / Game Over
├── electron-main.js               # Windows PC Desktop App Wrapper (1280x1024 Default)
├── capacitor.config.json          # Android APK Wrapper Config
├── package.json                   # VS Code / Node.js Build Scripts
├── MAKE_WINDOWS_EXE.bat           # 1-Click Windows .EXE Builder (Auto-detects Node!)
└── MAKE_ANDROID_APK.bat           # 1-Click Android .APK Builder (Auto-detects Java & Android SDK!)
```

---

## STEP 1: PC Par Bina Kisi Software Ke Foran Test Karen
1. ZIP file ko किसी folder main **Extract (Unzip)** karen.
2. Folder ko **VS Code** main open karen (`File -> Open Folder`).
3. Agar aap sirf `www/index.html` par double-click karen to game **100% Offline** foran chal paregi!

---

## STEP 2: Windows Computer Application (`.EXE`) Banane Ka Aasan Tarika (VS Code Main)
Flutter main Windows `.exe` ke liye 8 GB Visual Studio C++ chahiye hota tha — **JavaScript + Electron main uski bilkul zaroorat nahi!**

1. Sirf **Node.js LTS** install kar len (`https://nodejs.org` -> Download -> Next -> Next -> Finish).
2. Apne project folder main **`MAKE_WINDOWS_EXE.bat`** par double-click karen (ya VS Code Terminal main `./MAKE_WINDOWS_EXE.bat` likhen).
3. Yeh script khud Node.js dhoond lega (chahe Environment Variable kharab bhi ho!) aur **`dist_windows_exe`** folder main aapki ready-to-share **`.exe` Windows Application** bana kar folder khol dega!

---

## STEP 3: Android Mobile `.APK` Banane Ke 2 Sab Se Aasan Tarike

### Tarika A (SAB SE AASAN — Zero Coding / Zero Environment Variables / 30 Seconds!)
Agar aap ke PC par Java, Gradle ya Environment Variables tang kar rahe hain to yeh tarika **bina kisi SDK ya Environment Variable** ke kaam karta hai:
1. Apne Windows PC par **"Website 2 APK Builder"** (Gargoyle Software ka free offline Windows tool) open karen.
2. Mode main **"Local HTML Website"** select karen.
3. **Directory of Local Website** main is project ka **`www`** folder select karen (aur Index page `index.html` rakhen).
4. App Title **`Jewels of Mehran`** likhen, Orientation **Auto / Sensor** rakhen, aur **"Generate APK"** button daba den!
5. Sirf 15–30 seconds main aapka **100% Offline Android `.apk`** (Android 5.0 se Android 17+ compatible) tayyar ho jayega!

### Tarika B (VS Code + Android Studio Automatic `.BAT` Script)
Agar aap ke PC par Android Studio installed hai lekin Environment Variables (`JAVA_HOME` / `ANDROID_HOME`) ka error aata tha:
1. Hum ne **`MAKE_ANDROID_APK.bat`** ke andar **Auto-Environment Finder** likh diya hai!
2. Sirf **`MAKE_ANDROID_APK.bat`** par double-click karen — yeh khud `C:\Program Files\Android\Android Studio\jbr` se Java aur `AppData\Local\Android\Sdk` se Android SDK utha lega, `minSdkVersion 21` (Android 5.0) aur `targetSdkVersion 36` (Android 17+) set karega, aur seedha `android\app\build\outputs\apk\debug\app-debug.apk` tayyar kar dega!
