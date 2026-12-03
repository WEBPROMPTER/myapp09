export type LanguageCode = 'en' | 'ur' | 'zh' | 'ar' | 'hi';

export interface TranslationSet {
  gameTitle: string;
  gameSubtitle: string;
  play: string;
  continueGame: string;
  settings: string;
  resolution: string;
  language: string;
  flutterCodeBtn: string;
  contactLabel: string;
  contactCopied: string;
  downloadSingleHtml: string;
  downloadWindowsApp: string;
  levelJourney: string;
  milestoneEveryTen: string;
  milestoneToast: string;
  milestoneLevels: string;
  streakLabel: string;
  praiseGood: string;
  praiseExcellent: string;
  praiseAmazing: string;
  praiseLegendary: string;
  streakEncouragement: string;
  levelTarget: string;
  crushThese: string;
  targetsAllDone: string;
  targetsIncomplete: string;
  targetLeft: string;
  score: string;
  target: string;
  moves: string;
  level: string;
  bestScore: string;
  combo: string;
  pause: string;
  pausedTitle: string;
  resume: string;
  restart: string;
  home: string;
  back: string;
  levelComplete: string;
  nextLevel: string;
  gameOver: string;
  tryAgain: string;
  congratulations: string;
  movesBonus: string;
  tryAgainMsg: string;
  vibration: string;
  vibrationDesc: string;
  disabledOnPc: string;
  volume: string;
  volumeDesc: string;
  soundEffects: string;
  soundEffectsDesc: string;
  backgroundMusic: string;
  backgroundMusicDesc: string;
  crushEffect: string;
  crushEffectDesc: string;
  graphicsQuality: string;
  graphicsQualityDesc: string;
  autoHardwareNote: string;
  on: string;
  off: string;
  gfxVeryLow: string;
  gfxLow: string;
  gfxMedium: string;
  gfxHigh: string;
  gfxUltra: string;
  gfxUltraHd: string;
  res_640x480: string;
  res_800x600: string;
  res_1280x720: string;
  res_1280x1024: string;
  res_1366x768: string;
  res_1920x1080: string;
  res_2560x1440: string;
  res_3840x2160: string;
  resSubtitle: string;
  resActiveBadge: string;
  resDefaultBadge: string;
  langSubtitle: string;
  lang_en: string;
  lang_ur: string;
  lang_zh: string;
  lang_ar: string;
  lang_hi: string;
  offlineBadge: string;
  controlsHint: string;
  reshuffling: string;
  itemMango: string;
  itemMoon: string;
  itemStar: string;
  itemGem: string;
  itemFlower: string;
  itemDiamond: string;
  resetDefaults: string;
  codeModalTitle: string;
  codeModalSubtitle: string;
  downloadZip: string;
  copyFile: string;
  copied: string;
  tabSourceFiles: string;
  tabBuildGuide: string;
  tabTechStack: string;
  close: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationSet> = {
  // 1. ENGLISH (Default)
  en: {
    gameTitle: 'Jewels of Mehran',
    gameSubtitle: 'Pakistani Treasures Match-3 Puzzle',
    play: 'Play Game',
    continueGame: 'Play Level',
    settings: 'Settings',
    resolution: 'Screen Resolution',
    language: 'Language',
    flutterCodeBtn: 'Easy VS Code JS Code (APK & PC EXE)',
    contactLabel: 'Developer Contact',
    contactCopied: 'Copied!',
    downloadSingleHtml: 'Download Single HTML Game File',
    downloadWindowsApp: 'Zero-Install Windows App (.zip)',
    levelJourney: 'Royal Level Journey',
    milestoneEveryTen: 'A royal celebration awaits every 10 levels!',
    milestoneToast: 'Milestone Unlocked!',
    milestoneLevels: '{level} levels completed — keep shining!',
    streakLabel: 'Match Streak',
    praiseGood: 'GOOD!',
    praiseExcellent: 'EXCELLENT!',
    praiseAmazing: 'AMAZING!',
    praiseLegendary: 'LEGENDARY!',
    streakEncouragement: 'Keep matching without a miss!',
    levelTarget: 'Level Target',
    crushThese: 'Crush these treasures:',
    targetsAllDone: 'All targets complete!',
    targetsIncomplete: 'Some targets are still left',
    targetLeft: 'left',
    score: 'Score',
    target: 'Target',
    moves: 'Moves',
    level: 'Level',
    bestScore: 'Best Score',
    combo: 'Combo',
    pause: 'Pause',
    pausedTitle: 'Game Paused',
    resume: 'Resume Game',
    restart: 'Restart Level',
    home: 'Home Screen',
    back: 'Back',
    levelComplete: 'Level Complete!',
    nextLevel: 'Next Level',
    gameOver: 'Game Over!',
    tryAgain: 'Try Again',
    congratulations: 'Splendid! You cleared the royal treasury target!',
    movesBonus: 'Moves Bonus Included',
    tryAgainMsg: 'You ran out of moves before reaching the target score.',
    vibration: 'Vibration',
    vibrationDesc: 'Vibrate phone on every jewel match and crush',
    disabledOnPc: 'Disabled on PC',
    volume: 'Master Volume',
    volumeDesc: 'Controls both Sound Effects and Background Music (0 - 100)',
    soundEffects: 'Sound Effects',
    soundEffectsDesc: 'Crush chimes, tile swap, button clicks, and victory fanfare',
    backgroundMusic: 'Background Music',
    backgroundMusicDesc: 'Continuous looping Pakistani ambient Santoor melody',
    crushEffect: 'Crush / Blast Effect',
    crushEffectDesc: 'Explosive particles, shockwave glow, and gem bursts on match',
    graphicsQuality: 'Graphics Quality',
    graphicsQualityDesc: 'Changes shadows, jewel facets, glow, and animation smoothness immediately',
    autoHardwareNote: 'Auto-optimized for your device',
    on: 'ON',
    off: 'OFF',
    gfxVeryLow: 'Very Low',
    gfxLow: 'Low',
    gfxMedium: 'Medium',
    gfxHigh: 'High',
    gfxUltra: 'Ultra',
    gfxUltraHd: 'Ultra HD',
    res_640x480: '640 x 480',
    res_800x600: '800 x 600',
    res_1280x720: '1280 x 720 (HD)',
    res_1280x1024: '1280 x 1024 (My PC - 5:4 Square Screen)',
    res_1366x768: '1366 x 768',
    res_1920x1080: '1920 x 1080 (Full HD)',
    res_2560x1440: '2560 x 1440 (2K)',
    res_3840x2160: '3840 x 2160 (4K)',
    resSubtitle: 'Auto-fits 5:4 square screens and 16:9 widescreens with zero black bars',
    resActiveBadge: 'Selected',
    resDefaultBadge: 'Default',
    langSubtitle: 'Select one complete language for the entire game',
    lang_en: 'English',
    lang_ur: 'Urdu',
    lang_zh: 'Chinese (Simplified)',
    lang_ar: 'Arabic',
    lang_hi: 'Hindi',
    offlineBadge: '100% Offline • No Ads',
    controlsHint: 'Swipe, drag, or click two adjacent treasures to match 3 or more',
    reshuffling: 'No moves left — reshuffling treasures...',
    itemMango: 'Mango',
    itemMoon: 'Moon',
    itemStar: 'Star',
    itemGem: 'Gem',
    itemFlower: 'Flower',
    itemDiamond: 'Diamond',
    resetDefaults: 'Reset Default Settings',
    codeModalTitle: 'Easy VS Code HTML5 + CSS3 + JavaScript Project',
    codeModalSubtitle: 'Zero Environment Variable Hassle — Build Android APK & Windows PC .EXE Easily',
    downloadZip: 'Download Easy VS Code Project (.zip)',
    copyFile: 'Copy File Code',
    copied: 'Copied!',
    tabSourceFiles: 'Easy HTML / CSS / JS Files',
    tabBuildGuide: 'Easy APK & Windows .EXE Guide',
    tabTechStack: 'Coding Languages Used',
    close: 'Close',
  },

  // 2. URDU (100% Pure Urdu — Strictly ZERO English words mixed)
  ur: {
    gameTitle: 'جواہراتِ مہران',
    gameSubtitle: 'پاکستانی ثقافتی میچ تھری پہیلی',
    play: 'کھیل شروع کریں',
    continueGame: 'مرحلہ کھیلیں',
    settings: 'ترتیبات',
    resolution: 'اسکرین ریزولوشن',
    language: 'زبان کا انتخاب',
    flutterCodeBtn: 'آسان جاوا اسکرپٹ کوڈ (اے پی کے اور کمپیوٹر ایپ)',
    contactLabel: 'ڈیولپر رابطہ',
    contactCopied: 'نقل ہو گیا!',
    downloadSingleHtml: 'سنگل ایچ ٹی ایم ایل گیم فائل ڈاؤن لوڈ کریں',
    downloadWindowsApp: 'بغیر انسٹالیشن ونڈوز ایپ ڈاؤن لوڈ کریں',
    levelJourney: 'شاہی مراحل کا سفر',
    milestoneEveryTen: 'ہر دس مراحل پر شاہی مبارکباد آپ کا انتظار کر رہی ہے!',
    milestoneToast: 'بڑی کامیابی!',
    milestoneLevels: '{level} مراحل مکمل — اسی طرح آگے بڑھتے رہیں!',
    streakLabel: 'مسلسل کامیاب ملاپ',
    praiseGood: 'شاباش!',
    praiseExcellent: 'بہت شاندار!',
    praiseAmazing: 'حیرت انگیز!',
    praiseLegendary: 'ناقابلِ یقین!',
    streakEncouragement: 'بغیر رکے مسلسل ملاپ جاری رکھیں!',
    levelTarget: 'لیول کا ہدف',
    crushThese: 'ان خزانوں کو کرش کریں:',
    targetsAllDone: 'تمام ہدف مکمل ہو گئے!',
    targetsIncomplete: 'کچھ ہدف ابھی باقی ہیں',
    targetLeft: 'باقی',
    score: 'اسکور',
    target: 'ہدف',
    moves: 'چالیں',
    level: 'مرحلہ',
    bestScore: 'بہترین اسکور',
    combo: 'مسلسل ضرب',
    pause: 'وقفہ',
    pausedTitle: 'کھیل رکا ہوا ہے',
    resume: 'کھیل جاری رکھیں',
    restart: 'مرحلہ دوبارہ شروع کریں',
    home: 'مرکزی صفحہ',
    back: 'واپس',
    levelComplete: 'مرحلہ مکمل ہو گیا!',
    nextLevel: 'اگلا مرحلہ',
    gameOver: 'کھیل ختم!',
    tryAgain: 'دوبارہ کوشش کریں',
    congratulations: 'شاندار کامیابی! آپ نے مطلوبہ ہدف حاصل کر لیا!',
    movesBonus: 'اضافی چالوں کا انعام شامل',
    tryAgainMsg: 'ہدف تک پہنچنے سے پہلے آپ کی چالیں ختم ہو گئیں۔',
    vibration: 'تھرپکراہٹ',
    vibrationDesc: 'ہر ملاپ اور ٹوٹنے پر موبائل میں ہلکی جنبش',
    disabledOnPc: 'کمپیوٹر پر غیر فعال ہے',
    volume: 'مجموعی آواز',
    volumeDesc: 'صوتی اثرات اور پس منظر موسیقی دونوں کی آواز کم یا زیادہ کریں',
    soundEffects: 'صوتی اثرات',
    soundEffectsDesc: 'جواہرات ٹوٹنے، بدلنے، بٹن دبانے اور جیت کی آوازیں',
    backgroundMusic: 'پس منظر موسیقی',
    backgroundMusicDesc: 'مسلسل چلنے والی دلکش پاکستانی سنتور دھن',
    crushEffect: 'دھماکہ اور چمک کا اثر',
    crushEffectDesc: 'تین یا زائد چیزیں ملنے پر روشنی اور ذرات کا دھماکہ',
    graphicsQuality: 'تصویری معیار',
    graphicsQualityDesc: 'سائے، چمک اور حرکت کی نرمی کو فوری طور پر تبدیل کریں',
    autoHardwareNote: 'آپ کے آلے کے مطابق خودکار ترتیب',
    on: 'چالو',
    off: 'بند',
    gfxVeryLow: 'انتہائی کم',
    gfxLow: 'کم',
    gfxMedium: 'درمیانہ',
    gfxHigh: 'اعلیٰ',
    gfxUltra: 'انتہائی اعلیٰ',
    gfxUltraHd: 'الٹرا ایچ ڈی شفاف',
    res_640x480: '۶۴۰ × ۴۸۰',
    res_800x600: '۸۰۰ × ۶۰۰',
    res_1280x720: '۱۲۸۰ × ۷۲۰ (ایچ ڈی)',
    res_1280x1024: '۱۲۸۰ × ۱۰۲۴ (میرا کمپیوٹر - ۵:۴ چوکور اسکرین)',
    res_1366x768: '۱۳۶۶ × ۷۶۸',
    res_1920x1080: '۱۹۲۰ × ۱۰۸۰ (مکمل ایچ ڈی)',
    res_2560x1440: '۲۵۶۰ × ۱۴۴۰ (ٹو کے)',
    res_3840x2160: '۳۸۴۰ × ۲۱۶۰ (فور کے)',
    resSubtitle: 'چوکور ۵:۴ اور چوڑی ۱۶:۹ اسکرینوں پر بغیر سیاہ پٹیوں کے مکمل فٹ',
    resActiveBadge: 'منتخب شدہ',
    resDefaultBadge: 'طے شدہ',
    langSubtitle: 'پورے کھیل کے لیے ایک مکمل زبان منتخب کریں',
    lang_en: 'انگریزی',
    lang_ur: 'اردو',
    lang_zh: 'چینی (آسان)',
    lang_ar: 'عربی',
    lang_hi: 'ہندی',
    offlineBadge: 'سو فیصد آف لائن • بغیر اشتہارات',
    controlsHint: 'تین یا زیادہ ایک جیسی چیزیں ملانے کے لیے کھینچیں یا دو قریبی خانوں پر کلک کریں',
    reshuffling: 'کوئی چال باقی نہیں — جواہرات دوبارہ ترتیب دیے جا رہے ہیں...',
    itemMango: 'آم',
    itemMoon: 'چاند',
    itemStar: 'ستارہ',
    itemGem: 'نگینہ',
    itemFlower: 'پھول',
    itemDiamond: 'ہیرا',
    resetDefaults: 'طے شدہ ترتیبات بحال کریں',
    codeModalTitle: 'آسان وی ایس کوڈ جاوا اسکرپٹ پراجیکٹ',
    codeModalSubtitle: 'بغیر کسی انوائرمنٹ ویری ایبل پریشانی کے اے پی کے اور ونڈوز کمپیوٹر ایپ بنائیں',
    downloadZip: 'مکمل آسان کوڈ زپ فائل ڈاؤن لوڈ کریں',
    copyFile: 'فائل کوڈ نقل کریں',
    copied: 'نقل ہو گیا!',
    tabSourceFiles: 'آسان کوڈ فائلیں',
    tabBuildGuide: 'اے پی کے اور کمپیوٹر ایپ بنانے کا آسان طریقہ',
    tabTechStack: 'استعمال شدہ پروگرامنگ زبانیں',
    close: 'بند کریں',
  },

  // 3. CHINESE SIMPLIFIED (100% Pure Chinese — Strictly ZERO English words mixed)
  zh: {
    gameTitle: '梅赫兰宝石',
    gameSubtitle: '巴基斯坦珍宝三消益智游戏',
    play: '开始游戏',
    continueGame: '进入关卡',
    settings: '游戏设置',
    resolution: '画面分辨率',
    language: '语言选择',
    flutterCodeBtn: '简易源码与电脑安卓打包下载',
    contactLabel: '开发者联系方式',
    contactCopied: '已复制！',
    downloadSingleHtml: '下载单文件离线网页版',
    downloadWindowsApp: '下载免安装视窗应用',
    levelJourney: '皇家关卡旅程',
    milestoneEveryTen: '每通过十关，都有皇家里程碑庆典！',
    milestoneToast: '里程碑已解锁！',
    milestoneLevels: '已完成 {level} 关，继续闪耀前进！',
    streakLabel: '连续消除',
    praiseGood: '做得好！',
    praiseExcellent: '精彩绝伦！',
    praiseAmazing: '令人惊叹！',
    praiseLegendary: '传奇连击！',
    streakEncouragement: '保持连续消除，不要中断！',
    levelTarget: '关卡目标',
    crushThese: '消除这些宝物：',
    targetsAllDone: '所有目标已完成！',
    targetsIncomplete: '还有目标未完成',
    targetLeft: '剩余',
    score: '当前得分',
    target: '目标分数',
    moves: '剩余步数',
    level: '关卡',
    bestScore: '最高纪录',
    combo: '连击奖励',
    pause: '暂停',
    pausedTitle: '游戏已暂停',
    resume: '继续游戏',
    restart: '重新挑战本关',
    home: '返回主界面',
    back: '返回',
    levelComplete: '恭喜顺利通关！',
    nextLevel: '下一关卡',
    gameOver: '游戏结束！',
    tryAgain: '再试一次',
    congratulations: '太棒了！您已成功达成皇家宝库目标分数！',
    movesBonus: '已计入剩余步数奖励',
    tryAgainMsg: '步数已全部用完，未能达到目标分数。',
    vibration: '震动反馈',
    vibrationDesc: '每次成功匹配消除时触发手机震动',
    disabledOnPc: '电脑端已禁用',
    volume: '主音量调节',
    volumeDesc: '同时控制游戏音效与背景音乐音量（零至一百）',
    soundEffects: '游戏音效',
    soundEffectsDesc: '控制消除清脆声、交换声、按键声与通关号角',
    backgroundMusic: '背景音乐',
    backgroundMusicDesc: '自动开启并无限循环播放巴基斯坦古典扬琴旋律',
    crushEffect: '消除爆炸特效',
    crushEffectDesc: '开启后匹配三个以上宝石将显示绚丽粒子光环爆炸',
    graphicsQuality: '画面品质',
    graphicsQualityDesc: '立即切换阴影、宝石光泽与动画流畅度设置',
    autoHardwareNote: '已根据您的设备性能智能优化',
    on: '开启',
    off: '关闭',
    gfxVeryLow: '极低',
    gfxLow: '低',
    gfxMedium: '中等',
    gfxHigh: '高',
    gfxUltra: '极高',
    gfxUltraHd: '超高清臻享',
    res_640x480: '640 × 480',
    res_800x600: '800 × 600',
    res_1280x720: '1280 × 720（高清）',
    res_1280x1024: '1280 × 1024（我的电脑 - 5:4 方形屏幕）',
    res_1366x768: '1366 × 768',
    res_1920x1080: '1920 × 1080（全高清）',
    res_2560x1440: '2560 × 1440（二千级超清）',
    res_3840x2160: '3840 × 2160（四千级超高清）',
    resSubtitle: '完美自适应 5:4 方形屏幕与 16:9 宽屏，无黑边无裁切',
    resActiveBadge: '当前使用',
    resDefaultBadge: '默认推荐',
    langSubtitle: '选择一种语言后，整个游戏界面将完全切换为该语言',
    lang_en: '英语',
    lang_ur: '乌尔都语',
    lang_zh: '简体中文',
    lang_ar: '阿拉伯语',
    lang_hi: '印地语',
    offlineBadge: '百分之百纯离线 • 无广告',
    controlsHint: '滑动手指、鼠标拖拽或依次点击两个相邻珍宝即可连成三消',
    reshuffling: '当前无可用移动，正在重新洗牌…',
    itemMango: '芒果',
    itemMoon: '新月',
    itemStar: '星辰',
    itemGem: '红宝',
    itemFlower: '鲜花',
    itemDiamond: '钻石',
    resetDefaults: '恢复默认设置',
    codeModalTitle: '完整跨平台工程源代码与打包指南',
    codeModalSubtitle: '单套代码同时支持安卓五至十七以上系统、电脑端、苹果端与网页端',
    downloadZip: '下载完整工程压缩包',
    copyFile: '复制当前文件代码',
    copied: '已复制！',
    tabSourceFiles: '工程源码文件',
    tabBuildGuide: '电脑运行与安卓打包步骤',
    tabTechStack: '使用的编程语言',
    close: '关闭窗口',
  },

  // 4. ARABIC (100% Pure Arabic — Strictly ZERO English words mixed)
  ar: {
    gameTitle: 'جواهر مهران',
    gameSubtitle: 'لعبة ألغاز مطابقة الكنوز الباكستانية',
    play: 'ابدأ اللعب',
    continueGame: 'العب المستوى',
    settings: 'الإعدادات',
    resolution: 'دقة الشاشة',
    language: 'اختيار اللغة',
    flutterCodeBtn: 'شيفرة جافاسكريبت السهلة وبناء التطبيق',
    contactLabel: 'تواصل المطوّر',
    contactCopied: 'تم النسخ!',
    downloadSingleHtml: 'تنزيل ملف اللعبة المستقل',
    downloadWindowsApp: 'تنزيل تطبيق ويندوز بلا تثبيت',
    levelJourney: 'رحلة المستويات الملكية',
    milestoneEveryTen: 'احتفال ملكي رائع بعد كل عشرة مستويات!',
    milestoneToast: 'تم فتح إنجاز جديد!',
    milestoneLevels: 'أكملت {level} مستويات — واصل التألق!',
    streakLabel: 'سلسلة المطابقات',
    praiseGood: 'أحسنت!',
    praiseExcellent: 'ممتاز!',
    praiseAmazing: 'مذهل!',
    praiseLegendary: 'أسطوري!',
    streakEncouragement: 'واصل المطابقات المتتالية دون توقف!',
    levelTarget: 'هدف المستوى',
    crushThese: 'حطّم هذه الكنوز:',
    targetsAllDone: 'اكتملت كل الأهداف!',
    targetsIncomplete: 'ما زالت بعض الأهداف متبقية',
    targetLeft: 'متبقي',
    score: 'النقاط',
    target: 'الهدف',
    moves: 'الحركات',
    level: 'المستوى',
    bestScore: 'أفضل نتيجة',
    combo: 'تتابع مضاعف',
    pause: 'إيقاف مؤقت',
    pausedTitle: 'اللعبة متوقفة مؤقتاً',
    resume: 'استئناف اللعب',
    restart: 'إعادة المستوى',
    home: 'الشاشة الرئيسية',
    back: 'رجوع',
    levelComplete: 'اكتمل المستوى بنجاح!',
    nextLevel: 'المستوى التالي',
    gameOver: 'انتهت اللعبة!',
    tryAgain: 'حاول مرة أخرى',
    congratulations: 'أداء مذهل! لقد حققت النقاط المطلوبة ببراعة!',
    movesBonus: 'تمت إضافة مكافأة الحركات المتبقية',
    tryAgainMsg: 'لقد نفدت جميع الحركات قبل الوصول إلى النقاط المستهدفة.',
    vibration: 'الاهتزاز',
    vibrationDesc: 'اهتزاز الهاتف عند كل مطابقة وتحطيم للجواهر',
    disabledOnPc: 'غير متاح على الحاسوب',
    volume: 'مستوى الصوت العام',
    volumeDesc: 'يتحكم في مستوى المؤثرات الصوتية وموسيقى الخلفية معاً',
    soundEffects: 'المؤثرات الصوتية',
    soundEffectsDesc: 'أصوات التحطيم والتبديل والنقر على الأزرار ولحن الفوز',
    backgroundMusic: 'موسيقى الخلفية',
    backgroundMusicDesc: 'موسيقى هادئة مستمرة تعمل تلقائياً بتكرار متصل',
    crushEffect: 'تأثير الانفجار والوهج',
    crushEffectDesc: 'إظهار شرارات متوهجة وموجات ضوئية عند مطابقة ثلاث قطع فأكثر',
    graphicsQuality: 'جودة الرسوميات',
    graphicsQualityDesc: 'تغيير الظلال واللمعان وسلاسة الحركة بشكل فوري',
    autoHardwareNote: 'مضبوط تلقائياً ليتناسب مع جهازك',
    on: 'مفعّل',
    off: 'متوقف',
    gfxVeryLow: 'منخفضة جداً',
    gfxLow: 'منخفضة',
    gfxMedium: 'متوسطة',
    gfxHigh: 'عالية',
    gfxUltra: 'فائقة',
    gfxUltraHd: 'فائقة الدقة القصوى',
    res_640x480: '٦٤٠ × ٤۸٠',
    res_800x600: '٨٠٠ × ٦٠٠',
    res_1280x720: '١٢٨٠ × ٧٢٠ (عالي الدقة)',
    res_1280x1024: '١٢٨٠ × ١٠٢٤ (حاسوبي - شاشة مربعة ٥:٤)',
    res_1366x768: '١٣٦٦ × ٧٦٨',
    res_1920x1080: '١٩٢٠ × ١٠٨٠ (دقة كاملة)',
    res_2560x1440: '٢٥٦٠ × ١٤٤٠ (ثنائي الدقة)',
    res_3840x2160: '٣٨٤٠ × ٢١٦٠ (رباعي الدقة)',
    resSubtitle: 'ملاءمة تلقائية للشاشات المربعة ٥:٤ والعريضة ١٦:٩ بدون حواف سوداء',
    resActiveBadge: 'مُحدّد',
    resDefaultBadge: 'افتراضي',
    langSubtitle: 'اختر لغة واحدة كاملة ليتم تحويل جميع القوائم والأزرار إليها',
    lang_en: 'الإنجليزية',
    lang_ur: 'الأردية',
    lang_zh: 'الصينية المبسطة',
    lang_ar: 'العربية',
    lang_hi: 'الهندية',
    offlineBadge: 'يعمل بالكامل بدون إنترنت • بلا إعلانات',
    controlsHint: 'اسحب أو انقر على قطعتين متجاورتين لمطابقة ثلاث قطع متماثلة أو أكثر',
    reshuffling: 'لا توجد حركات متاحة — جاري إعادة ترتيب اللوحة...',
    itemMango: 'مانجو',
    itemMoon: 'هلال',
    itemStar: 'نجمة',
    itemGem: 'ياقوتة',
    itemFlower: 'زهرة',
    itemDiamond: 'ألماسة',
    resetDefaults: 'استعادة الإعدادات الافتراضية',
    codeModalTitle: 'مشروع فلاتر وفليم الكامل ودليل البناء',
    codeModalSubtitle: 'يدعم أندرويد ٥.٠ حتى أندرويد ١٧ فما فوق وحاسوب ويندوز والويب',
    downloadZip: 'تنزيل ملف المشروع الكامل',
    copyFile: 'نسخ شيفرة الملف',
    copied: 'تم النسخ!',
    tabSourceFiles: 'ملفات الشيفرة المصدرية',
    tabBuildGuide: 'خطوات التشغيل وبناء الحزمة',
    tabTechStack: 'لغات البرمجة المستخدمة',
    close: 'إغلاق',
  },

  // 5. HINDI (100% Pure Hindi — Strictly ZERO English words mixed)
  hi: {
    gameTitle: 'मेहरान के रत्न',
    gameSubtitle: 'पाकिस्तानी शैली तीन-मिलान पहेली खेल',
    play: 'खेल शुरू करें',
    continueGame: 'स्तर खेलें',
    settings: 'सेटिंग्स',
    resolution: 'स्क्रीन रिज़ॉल्यूशन',
    language: 'भाषा चयन',
    flutterCodeBtn: 'आसान जावास्क्रिप्ट कोड और एपीके मार्गदर्शिका',
    contactLabel: 'डेवलपर संपर्क',
    contactCopied: 'कॉपी हो गया!',
    downloadSingleHtml: 'एकल ऑफ़लाइन गेम फ़ाइल डाउनलोड करें',
    downloadWindowsApp: 'बिना इंस्टॉल विंडोज़ ऐप डाउनलोड करें',
    levelJourney: 'शाही स्तर यात्रा',
    milestoneEveryTen: 'हर दस स्तरों पर शाही उपलब्धि समारोह!',
    milestoneToast: 'बड़ी उपलब्धि खुली!',
    milestoneLevels: '{level} स्तर पूरे — चमकते रहें!',
    streakLabel: 'लगातार मिलान',
    praiseGood: 'शाबाश!',
    praiseExcellent: 'बहुत बढ़िया!',
    praiseAmazing: 'अद्भुत!',
    praiseLegendary: 'अविस्मरणीय!',
    streakEncouragement: 'बिना रुके लगातार मिलान जारी रखें!',
    levelTarget: 'स्तर लक्ष्य',
    crushThese: 'इन खज़ानों को तोड़ें:',
    targetsAllDone: 'सभी लक्ष्य पूरे हुए!',
    targetsIncomplete: 'कुछ लक्ष्य अभी बाकी हैं',
    targetLeft: 'बाकी',
    score: 'अंक',
    target: 'लक्ष्य',
    moves: 'चालें',
    level: 'स्तर',
    bestScore: 'सर्वश्रेष्ठ अंक',
    combo: 'लगातार बोनस',
    pause: 'रोकें',
    pausedTitle: 'खेल रुका हुआ है',
    resume: 'खेल जारी रखें',
    restart: 'स्तर पुनः आरंभ करें',
    home: 'मुख्य पटल',
    back: 'वापस',
    levelComplete: 'स्तर सफलतापूर्वक पूरा हुआ!',
    nextLevel: 'अगला स्तर',
    gameOver: 'खेल समाप्त!',
    tryAgain: 'पुनः प्रयास करें',
    congratulations: 'शानदार! आपने शाही ख़ज़ाने का लक्ष्य पार कर लिया!',
    movesBonus: 'शेष चालों का बोनस शामिल',
    tryAgainMsg: 'लक्ष्य अंक तक पहुँचने से पहले आपकी चालें समाप्त हो गईं।',
    vibration: 'कंपन',
    vibrationDesc: 'हर रत्न मिलान और टूटने पर मोबाइल में कंपन',
    disabledOnPc: 'कंप्यूटर पर निष्क्रिय',
    volume: 'मुख्य ध्वनि स्तर',
    volumeDesc: 'ध्वनि प्रभाव और पृष्ठभूमि संगीत दोनों की आवाज़ नियंत्रित करें',
    soundEffects: 'ध्वनि प्रभाव',
    soundEffectsDesc: 'रत्न टूटने, बदलने, बटन क्लिक और जीत की ध्वनि',
    backgroundMusic: 'पृष्ठभूमि संगीत',
    backgroundMusicDesc: 'लगातार बिना रुके बजने वाली मधुर संतूर धुन',
    crushEffect: 'विस्फोट और चमक प्रभाव',
    crushEffectDesc: 'तीन या अधिक रत्न मिलने पर कण विस्फोट और प्रकाश तरंग दिखाएं',
    graphicsQuality: 'ग्राफ़िक्स गुणवत्ता',
    graphicsQualityDesc: 'छाया, चमक और एनिमेशन सहजता को तुरंत बदलें',
    autoHardwareNote: 'आपके उपकरण के अनुसार स्वतः अनुकूलित',
    on: 'चालू',
    off: 'बंद',
    gfxVeryLow: 'अत्यंत कम',
    gfxLow: 'कम',
    gfxMedium: 'मध्यम',
    gfxHigh: 'उच्च',
    gfxUltra: 'अति उच्च',
    gfxUltraHd: 'अल्ट्रा उच्च स्पष्टता',
    res_640x480: '640 × 480',
    res_800x600: '800 × 600',
    res_1280x720: '1280 × 720 (उच्च स्पष्टता)',
    res_1280x1024: '1280 × 1024 (मेरा कंप्यूटर - 5:4 चौकोर स्क्रीन)',
    res_1366x768: '1366 × 768',
    res_1920x1080: '1920 × 1080 (पूर्ण स्पष्टता)',
    res_2560x1440: '2560 × 1440 (दो हज़ार श्रेणी)',
    res_3840x2160: '3840 × 2160 (चार हज़ार श्रेणी)',
    resSubtitle: '5:4 चौकोर और 16:9 चौड़ी स्क्रीन पर बिना काली पट्टी के स्वतः सटीक फ़िट',
    resActiveBadge: 'चयनित',
    resDefaultBadge: 'डिफ़ॉल्ट',
    langSubtitle: 'पूरे खेल के सभी बटन और मेनू बदलने के लिए एक भाषा चुनें',
    lang_en: 'अंग्रेज़ी',
    lang_ur: 'उर्दू',
    lang_zh: 'सरलीकृत चीनी',
    lang_ar: 'अरबी',
    lang_hi: 'हिन्दी',
    offlineBadge: 'पूर्णतः ऑफ़लाइन • विज्ञापन मुक्त',
    controlsHint: 'तीन या अधिक समान रत्न मिलाने के लिए स्वाइप करें या दो पास के रत्नों पर क्लिक करें',
    reshuffling: 'कोई चाल शेष नहीं — रत्न पुनः व्यवस्थित किए जा रहे हैं...',
    itemMango: 'आम',
    itemMoon: 'चाँद',
    itemStar: 'सितारा',
    itemGem: 'रत्न',
    itemFlower: 'फूल',
    itemDiamond: 'हीरा',
    resetDefaults: 'डिफ़ॉल्ट सेटिंग्स बहाल करें',
    codeModalTitle: 'संपूर्ण फ़्लटर और फ़्लेम परियोजना कोड',
    codeModalSubtitle: 'एंड्रॉइड 5.0 से एंड्रॉइड 17+, विंडोज़ कंप्यूटर, आईओएस और वेब समर्थित',
    downloadZip: 'संपूर्ण फ़्लटर प्रोजेक्ट डाउनलोड करें',
    copyFile: 'फ़ाइल कोड कॉपी करें',
    copied: 'कॉपी हो गया!',
    tabSourceFiles: 'स्रोत कोड फ़ाइलें',
    tabBuildGuide: 'कंप्यूटर और एपीके निर्माण विधि',
    tabTechStack: 'प्रयुक्त प्रोग्रामिंग भाषाएँ',
    close: 'बंद करें',
  },
};

const URDU_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function isRtlLanguage(lang: LanguageCode): boolean {
  return lang === 'ur' || lang === 'ar';
}

export function formatLocalizedNumber(num: number, lang: LanguageCode): string {
  const raw = Math.round(num).toString();
  if (lang === 'ur') {
    return raw.replace(/\d/g, (d) => URDU_DIGITS[Number(d)]);
  }
  if (lang === 'ar') {
    return raw.replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]);
  }
  return raw;
}
