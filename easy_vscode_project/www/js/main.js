(function () {
  var LM = window.Mehran.LanguageManager;
  var RM = window.Mehran.ResolutionManager;
  var GM = window.Mehran.GraphicsManager;
  var SM = window.Mehran.SoundManager;
  var GB = window.Mehran.GameBoard;

  var STORAGE_KEY = 'mehran_jewels_easy_js_v1';

  function loadSettings() {
    var def = {
      language: 'en',
      resolution: RM.DEFAULT_ID, // 1280x1024 (5:4 Default)
      vibration: true,
      volume: 80,
      sfxEnabled: true,
      musicEnabled: true,
      crushEffectEnabled: true,
      graphicsQuality: GM.detectOptimalQuality(),
      bestScore: 0,
      highestLevel: 1
    };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      for (var k in def) {
        if (parsed[k] !== undefined) def[k] = parsed[k];
      }
      return def;
    } catch (e) {
      return def;
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {}
  }

  var settings = loadSettings();
  var currentRoute = 'home';
  var prevRoute = 'home';
  var paused = false;
  var activeCanvas = null;
  var rafId = 0;
  var milestoneLevel = null;
  var lastMilestoneLevel = 0;

  var engine = new GB.BoardEngine(function () {
    if (engine.score > settings.bestScore) {
      settings.bestScore = engine.score;
    }
    if (engine.phase === 'levelComplete' && engine.level + 1 > settings.highestLevel) {
      settings.highestLevel = engine.level + 1;
    }
    if (engine.phase === 'levelComplete' && engine.level % 10 === 0 && lastMilestoneLevel !== engine.level) {
      lastMilestoneLevel = engine.level;
      milestoneLevel = engine.level;
      setTimeout(function () {
        milestoneLevel = null;
        if (currentRoute === 'play') renderApp();
      }, 5200);
    }
    saveSettings();
    if (currentRoute === 'play') renderApp();
  });

  SM.configure(settings);

  function updateSetting(key, val) {
    settings[key] = val;
    saveSettings();
    SM.configure(settings);
    renderApp();
  }

  function navigate(next) {
    prevRoute = currentRoute;
    currentRoute = next;
    renderApp();
  }

  function renderMiniItemIcons() {
    var minis = document.querySelectorAll('canvas[data-mini-item]');
    var gfx = GM.PROFILES[settings.graphicsQuality];
    for (var i = 0; i < minis.length; i++) {
      var c = minis[i];
      var item = c.getAttribute('data-mini-item');
      c.width = 40;
      c.height = 40;
      var ctx = c.getContext('2d');
      GB.drawItem(ctx, item, 20, 20, 15, gfx, 0.8, false);
    }
  }

  function journeyHtml(currentLevel, compact) {
    var tr = LM.TRANSLATIONS[settings.language];
    var iconSize = compact ? 16 : 18;
    var html = '<div class="journey-panel' + (compact ? ' compact' : '') + '">' +
      '<div class="journey-heading">♛ ' + tr.levelJourney + '</div><div class="journey-levels">';
    for (var i = 0; i < 4; i++) {
      var lvl = currentLevel + i;
      var tg = GB.generateLevelTargets(lvl);
      var icons = '';
      for (var k = 0; k < tg.length; k++) {
        icons += '<span class="journey-item"><canvas data-mini-item="' + tg[k].item + '" style="width:' + iconSize + 'px;height:' + iconSize + 'px"></canvas><em>×' + LM.formatNum(tg[k].required, settings.language) + '</em></span>';
      }
      html += '<div class="journey-node' + (lvl % 10 === 0 ? ' milestone' : '') + '">' +
        '<strong>' + tr.level + ' ' + LM.formatNum(lvl, settings.language) + '</strong>' +
        '<span class="journey-icons">' + icons + '</span></div>';
    }
    html += '</div>' + (compact ? '' : '<p>' + tr.milestoneEveryTen + '</p>') + '</div>';
    return html;
  }

  /** Level mission: crush N of each listed treasure (shown above the board). */
  function targetsHtml() {
    var tr = LM.TRANSLATIONS[settings.language];
    var names = { mango: tr.itemMango, moon: tr.itemMoon, star: tr.itemStar, gem: tr.itemGem, flower: tr.itemFlower, diamond: tr.itemDiamond };
    var pct = GB.targetsPercent(engine.targets);
    var html = '<div class="targets-panel"><div class="targets-head"><strong>◎ ' + tr.levelTarget + '</strong><span>' + pct + '%</span></div><div class="targets-row" style="grid-template-columns:repeat(' + Math.max(1, engine.targets.length) + ',minmax(0,1fr))">';
    for (var i = 0; i < engine.targets.length; i++) {
      var t = engine.targets[i];
      var got = Math.min(t.collected, t.required);
      var done = got >= t.required;
      html += '<div class="target-chip' + (done ? ' done' : '') + '">' +
        '<canvas data-mini-item="' + t.item + '" style="width:28px;height:28px"></canvas>' +
        '<div style="min-width:0;flex:1"><b>' + LM.formatNum(got, settings.language) + '<i>/' + LM.formatNum(t.required, settings.language) + '</i></b>' +
        '<small>' + names[t.item] + '</small>' +
        '<span class="target-bar"><span style="width:' + Math.round((got / Math.max(1, t.required)) * 100) + '%"></span></span></div>' +
        (done ? '<em class="target-tick">✓</em>' : '') +
        '</div>';
    }
    return html + '</div></div>';
  }

  function streakFooterHtml() {
    var tr = LM.TRANSLATIONS[settings.language];
    return '<div class="streak-footer"><span class="floating-gem">✦</span><div><strong>' +
      tr.streakLabel + ': ×' + LM.formatNum(engine.streak, settings.language) + '</strong>' +
      '<small>' + tr.streakEncouragement + '</small></div><span class="floating-gem delayed">✦</span></div>';
  }

  function renderApp() {
    var root = document.getElementById('app-root');
    var lang = settings.language;
    var tr = LM.TRANSLATIONS[lang];
    var rtl = LM.isRtl(lang);
    var gfx = GM.PROFILES[settings.graphicsQuality];
    document.title = tr.gameTitle;

    var shellClass = 'screen-shell lang-' + lang + ' ' + (gfx.gradients ? 'gfx-rich' : 'gfx-flat');
    var dirAttr = rtl ? 'rtl' : 'ltr';

    if (currentRoute === 'home') {
      activeCanvas = null;
      var itemNames = {
        mango: tr.itemMango, moon: tr.itemMoon, star: tr.itemStar,
        gem: tr.itemGem, flower: tr.itemFlower, diamond: tr.itemDiamond
      };
      var itemsHtml = '';
      for (var i = 0; i < GB.ITEMS.length; i++) {
        var it = GB.ITEMS[i];
        itemsHtml += '<div class="item-mini"><canvas data-mini-item="' + it + '" style="width:36px;height:36px"></canvas><span>' + itemNames[it] + '</span></div>';
      }

      root.innerHTML =
        '<div dir="' + dirAttr + '" class="' + shellClass + '" style="align-items:flex-start;overflow-y:auto">' +
          '<div class="home-flow">' + journeyHtml(settings.highestLevel, false) +
          '<div class="card-panel">' +
            '<div class="badge-offline">' + tr.offlineBadge + '</div>' +
            '<h1 class="hero-title">' + tr.gameTitle + '</h1>' +
            '<p class="hero-subtitle">' + tr.gameSubtitle + '</p>' +
            '<div class="items-showcase">' + itemsHtml + '</div>' +
            '<div class="stats-pills">' +
              '<span class="stat-pill">' + tr.bestScore + ': ' + LM.formatNum(settings.bestScore, lang) + '</span>' +
              '<span class="stat-pill">' + tr.level + ': ' + LM.formatNum(settings.highestLevel, lang) + '</span>' +
            '</div>' +
            '<button id="btn-play" class="btn-primary">▶ ' + tr.play + '</button>' +
            '<div class="menu-grid">' +
              '<button id="btn-settings" class="btn-secondary">⚙ ' + tr.settings + '</button>' +
              '<button id="btn-res" class="btn-secondary">🖥 ' + tr.resolution + '</button>' +
              '<button id="btn-lang" class="btn-secondary">🌐 ' + tr.language + '</button>' +
            '</div>' +
            '<div class="contact-banner">' +
              '<span>📞 ' + tr.contactLabel + ':</span>' +
              '<span class="contact-number">' + LM.CONTACT_NUMBER + '</span>' +
            '</div>' +
          '</div>' + streakFooterHtml() + '</div>' +
        '</div>';

      renderMiniItemIcons();
      document.getElementById('btn-play').onclick = function () {
        SM.playClick();
        paused = false;
        engine.startLevel(settings.highestLevel);
        navigate('play');
      };
      document.getElementById('btn-settings').onclick = function () { SM.playClick(); navigate('settings'); };
      document.getElementById('btn-res').onclick = function () { SM.playClick(); navigate('resolution'); };
      document.getElementById('btn-lang').onclick = function () { SM.playClick(); navigate('language'); };
      return;
    }

    if (currentRoute === 'settings') {
      activeCanvas = null;
      var vibControl = SM.isVibrationSupported()
        ? '<button id="tog-vib" class="toggle-btn ' + (settings.vibration ? 'toggle-on' : 'toggle-off') + '">' + (settings.vibration ? tr.on : tr.off) + '</button>'
        : '<span class="pc-disabled-pill">' + tr.disabledOnPc + '</span>';

      var gfxButtons = '';
      for (var g = 0; g < GM.ORDER.length; g++) {
        var qId = GM.ORDER[g];
        var prof = GM.PROFILES[qId];
        gfxButtons += '<button data-gfx="' + qId + '" class="choice-btn ' + (settings.graphicsQuality === qId ? 'active' : '') + '">' + tr[prof.labelKey] + '</button>';
      }

      root.innerHTML =
        '<div dir="' + dirAttr + '" class="' + shellClass + '">' +
          '<div class="card-panel" style="max-width:680px">' +
            '<div class="header-row">' +
              '<button id="btn-back" class="btn-back">' + tr.back + '</button>' +
              '<h2>' + tr.settings + '</h2>' +
              '<span></span>' +
            '</div>' +
            '<div class="setting-row"><div class="setting-top"><div><div class="setting-title">' + tr.vibration + '</div><div class="setting-desc">' + tr.vibrationDesc + '</div></div>' + vibControl + '</div></div>' +
            '<div class="setting-row"><div class="setting-top"><div><div class="setting-title">' + tr.volume + '</div><div class="setting-desc">' + tr.volumeDesc + '</div></div><strong style="color:#fde047;font-size:18px">' + LM.formatNum(settings.volume, lang) + '</strong></div>' +
              '<input id="vol-range" class="volume-slider" type="range" min="0" max="100" value="' + settings.volume + '" /></div>' +
            '<div class="setting-row"><div class="setting-top"><div><div class="setting-title">' + tr.soundEffects + '</div><div class="setting-desc">' + tr.soundEffectsDesc + '</div></div>' +
              '<button id="tog-sfx" class="toggle-btn ' + (settings.sfxEnabled ? 'toggle-on' : 'toggle-off') + '">' + (settings.sfxEnabled ? tr.on : tr.off) + '</button></div></div>' +
            '<div class="setting-row"><div class="setting-top"><div><div class="setting-title">' + tr.backgroundMusic + '</div><div class="setting-desc">' + tr.backgroundMusicDesc + '</div></div>' +
              '<button id="tog-music" class="toggle-btn ' + (settings.musicEnabled ? 'toggle-on' : 'toggle-off') + '">' + (settings.musicEnabled ? tr.on : tr.off) + '</button></div></div>' +
            '<div class="setting-row"><div class="setting-top"><div><div class="setting-title">' + tr.crushEffect + '</div><div class="setting-desc">' + tr.crushEffectDesc + '</div></div>' +
              '<button id="tog-crush" class="toggle-btn ' + (settings.crushEffectEnabled ? 'toggle-on' : 'toggle-off') + '">' + (settings.crushEffectEnabled ? tr.on : tr.off) + '</button></div></div>' +
            '<div class="setting-row"><div class="setting-title">' + tr.graphicsQuality + '</div><div class="setting-desc">' + tr.graphicsQualityDesc + '</div><div class="gfx-grid">' + gfxButtons + '</div></div>' +
            '<div class="menu-grid" style="grid-template-columns:1fr 1fr;margin-top:4px">' +
              '<button id="go-res" class="btn-secondary">🖥 ' + tr.resolution + '</button>' +
              '<button id="go-lang" class="btn-secondary">🌐 ' + tr.language + '</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('btn-back').onclick = function () { SM.playClick(); currentRoute = 'home'; renderApp(); };
      var vibEl = document.getElementById('tog-vib');
      if (vibEl) vibEl.onclick = function () { SM.playClick(); updateSetting('vibration', !settings.vibration); };
      document.getElementById('vol-range').oninput = function (e) { updateSetting('volume', Number(e.target.value)); };
      document.getElementById('tog-sfx').onclick = function () { updateSetting('sfxEnabled', !settings.sfxEnabled); SM.playClick(); };
      document.getElementById('tog-music').onclick = function () { SM.playClick(); updateSetting('musicEnabled', !settings.musicEnabled); };
      document.getElementById('tog-crush').onclick = function () { SM.playClick(); updateSetting('crushEffectEnabled', !settings.crushEffectEnabled); };
      var gfxEls = document.querySelectorAll('[data-gfx]');
      for (var j = 0; j < gfxEls.length; j++) {
        gfxEls[j].onclick = function () { SM.playClick(); updateSetting('graphicsQuality', this.getAttribute('data-gfx')); };
      }
      document.getElementById('go-res').onclick = function () { SM.playClick(); navigate('resolution'); };
      document.getElementById('go-lang').onclick = function () { SM.playClick(); navigate('language'); };
      return;
    }

    if (currentRoute === 'resolution') {
      activeCanvas = null;
      var resList = '';
      for (var r = 0; r < RM.PRESETS.length; r++) {
        var p = RM.PRESETS[r];
        var isSel = p.id === settings.resolution;
        resList += '<button data-res="' + p.id + '" class="list-option ' + (isSel ? 'active' : '') + '"><span>' + tr[p.labelKey] + '</span><span>' + (isSel ? '✔' : '') + '</span></button>';
      }
      root.innerHTML =
        '<div dir="' + dirAttr + '" class="' + shellClass + '">' +
          '<div class="card-panel">' +
            '<div class="header-row"><button id="btn-back" class="btn-back">' + tr.back + '</button><h2>' + tr.resolution + '</h2><span></span></div>' +
            resList +
          '</div>' +
        '</div>';
      document.getElementById('btn-back').onclick = function () { SM.playClick(); currentRoute = prevRoute === 'settings' ? 'settings' : 'home'; renderApp(); };
      var rBtns = document.querySelectorAll('[data-res]');
      for (var rb = 0; rb < rBtns.length; rb++) {
        rBtns[rb].onclick = function () { SM.playClick(); updateSetting('resolution', this.getAttribute('data-res')); };
      }
      return;
    }

    if (currentRoute === 'language') {
      activeCanvas = null;
      var langs = [
        { c: 'en', l: tr.lang_en },
        { c: 'ur', l: tr.lang_ur },
        { c: 'zh', l: tr.lang_zh },
        { c: 'ar', l: tr.lang_ar },
        { c: 'hi', l: tr.lang_hi }
      ];
      var lHtml = '';
      for (var li = 0; li < langs.length; li++) {
        var item = langs[li];
        var active = item.c === settings.language;
        lHtml += '<button data-lang="' + item.c + '" class="list-option ' + (active ? 'active' : '') + '"><span>' + item.l + '</span><span>' + (active ? '✔' : '') + '</span></button>';
      }
      root.innerHTML =
        '<div dir="' + dirAttr + '" class="' + shellClass + '">' +
          '<div class="card-panel">' +
            '<div class="header-row"><button id="btn-back" class="btn-back">' + tr.back + '</button><h2>' + tr.language + '</h2><span></span></div>' +
            lHtml +
          '</div>' +
        '</div>';
      document.getElementById('btn-back').onclick = function () { SM.playClick(); currentRoute = prevRoute === 'settings' ? 'settings' : 'home'; renderApp(); };
      var lBtns = document.querySelectorAll('[data-lang]');
      for (var lb = 0; lb < lBtns.length; lb++) {
        lBtns[lb].onclick = function () { SM.playClick(); updateSetting('language', this.getAttribute('data-lang')); };
      }
      return;
    }

    // PLAY ROUTE
    var layout = RM.computeLayout(window.innerWidth, window.innerHeight);
    var pct = GB.targetsPercent(engine.targets);

    var modalHtml = '';
    if (paused) {
      modalHtml =
        '<div class="modal-backdrop"><div class="modal-box">' +
          '<h2 style="color:#fde68a">' + tr.pausedTitle + '</h2>' +
          '<button id="m-resume" class="btn-primary" style="margin:0">' + tr.resume + '</button>' +
          '<button id="m-restart" class="btn-secondary">' + tr.restart + '</button>' +
          '<button id="m-home" class="btn-secondary">' + tr.home + '</button>' +
        '</div></div>';
    } else if (engine.phase === 'levelComplete' || engine.phase === 'gameOver') {
      var won = engine.phase === 'levelComplete';
      modalHtml =
        '<div class="modal-backdrop"><div class="modal-box">' +
          '<h2 style="color:#fde68a;font-size:26px">' + (won ? tr.levelComplete : tr.gameOver) + '</h2>' +
          '<p style="font-size:14px;color:#e2e8f0">' + (won ? tr.congratulations : tr.tryAgainMsg) + '</p>' +
          '<div class="hud-val">' + tr.score + ': ' + LM.formatNum(engine.score, lang) + '</div>' +
          '<p style="font-size:12px;color:#a7f3d0;margin:0">' + (won ? tr.targetsAllDone : tr.targetsIncomplete) + '</p>' +
          targetsHtml() +
          '<button id="m-next" class="btn-primary" style="margin:0">' + (won ? tr.nextLevel : tr.tryAgain) + '</button>' +
          '<button id="m-home" class="btn-secondary">' + tr.home + '</button>' +
        '</div></div>';
    }

    if (engine.praiseTier > 0 && !paused && engine.phase !== 'levelComplete' && engine.phase !== 'gameOver') {
      var praiseText = engine.praiseTier === 4 ? tr.praiseLegendary : engine.praiseTier === 3 ? tr.praiseAmazing : engine.praiseTier === 2 ? tr.praiseExcellent : tr.praiseGood;
      modalHtml += '<div class="praise-banner">' + praiseText + '<small>' + tr.streakLabel + ' ×' + LM.formatNum(Math.max(engine.streak, engine.combo), lang) + '</small></div>';
    }
    if (milestoneLevel !== null) {
      modalHtml += '<div class="milestone-toast"><strong>' + tr.milestoneToast + '</strong><span>' +
        tr.milestoneLevels.replace('{level}', LM.formatNum(milestoneLevel, lang)) + '</span></div>';
    }

    if (layout.isLandscape) {
      root.innerHTML =
        '<div dir="' + dirAttr + '" class="' + shellClass + '">' +
          '<div class="play-layout-landscape">' +
            '<div class="hud-side" style="width:' + layout.hudWidth + 'px">' +
              '<div style="display:flex;justify-content:space-between;align-items:center">' +
                '<strong style="color:#fde68a;font-size:18px">' + tr.gameTitle + '</strong>' +
                '<button id="p-pause" class="btn-back">⏸</button>' +
              '</div>' +
              '<div class="hud-stat-grid">' +
                '<div class="hud-box"><div class="hud-label">' + tr.level + '</div><div class="hud-val">' + LM.formatNum(engine.level, lang) + '</div></div>' +
                '<div class="hud-box"><div class="hud-label">' + tr.moves + '</div><div class="hud-val" style="color:#34d399">' + LM.formatNum(engine.movesLeft, lang) + '</div></div>' +
              '</div>' +
              '<div class="hud-box">' +
                '<div class="hud-label">' + tr.score + '</div>' +
                '<div class="hud-val">' + LM.formatNum(engine.score, lang) + '</div>' +
                '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
              '</div>' + targetsHtml() +
              '<button id="p-restart" class="btn-secondary">' + tr.restart + '</button>' +
              '<button id="p-home" class="btn-secondary">' + tr.home + '</button>' +
            '</div>' +
            '<canvas id="game-canvas" class="board-canvas" style="width:' + layout.boardSize + 'px;height:' + layout.boardSize + 'px"></canvas>' +
          '</div>' +
          modalHtml +
        '</div>';
    } else {
      root.innerHTML =
        '<div dir="' + dirAttr + '" class="' + shellClass + '">' +
          '<div class="play-layout-portrait" style="justify-content:flex-start">' +
            '<div style="width:' + layout.boardSize + 'px">' + journeyHtml(engine.level, true) + '</div>' +
            '<div class="hud-top" style="width:' + layout.boardSize + 'px">' +
              '<div style="display:flex;justify-content:space-between;align-items:center">' +
                '<button id="p-home" class="btn-back">🏠</button>' +
                '<span>' + tr.level + ' ' + LM.formatNum(engine.level, lang) + ' | ' + tr.score + ' ' + LM.formatNum(engine.score, lang) + ' | ' + tr.moves + ': ' + LM.formatNum(engine.movesLeft, lang) + '</span>' +
                '<button id="p-pause" class="btn-back">⏸</button>' +
              '</div>' +
              '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
            '</div>' +
            '<div style="width:' + layout.boardSize + 'px">' + targetsHtml() + '</div>' +
            '<canvas id="game-canvas" class="board-canvas" style="width:' + layout.boardSize + 'px;height:' + layout.boardSize + 'px"></canvas>' +
            '<div style="width:' + layout.boardSize + 'px">' + streakFooterHtml() + '</div>' +
          '</div>' +
          modalHtml +
        '</div>';
    }

    activeCanvas = document.getElementById('game-canvas');
    bindCanvasInput(activeCanvas);
    renderMiniItemIcons();

    var pPause = document.getElementById('p-pause');
    if (pPause) pPause.onclick = function () { SM.playClick(); paused = true; renderApp(); };
    var pRestart = document.getElementById('p-restart');
    if (pRestart) pRestart.onclick = function () { SM.playClick(); engine.startLevel(engine.level); };
    var pHome = document.getElementById('p-home');
    if (pHome) pHome.onclick = function () { SM.playClick(); currentRoute = 'home'; renderApp(); };

    var mResume = document.getElementById('m-resume');
    if (mResume) mResume.onclick = function () { SM.playClick(); paused = false; renderApp(); };
    var mRestart = document.getElementById('m-restart');
    if (mRestart) mRestart.onclick = function () { SM.playClick(); paused = false; engine.startLevel(engine.level); renderApp(); };
    var mNext = document.getElementById('m-next');
    if (mNext) mNext.onclick = function () {
      SM.playClick();
      var nextLvl = engine.phase === 'levelComplete' ? engine.level + 1 : engine.level;
      engine.startLevel(nextLvl);
      renderApp();
    };
    var mHome = document.getElementById('m-home');
    if (mHome) mHome.onclick = function () { SM.playClick(); paused = false; currentRoute = 'home'; renderApp(); };
  }

  function bindCanvasInput(canvas) {
    if (!canvas) return;
    var drag = null;
    function toCell(clientX, clientY) {
      var rect = canvas.getBoundingClientRect();
      var pad = Math.max(6, Math.round(rect.width * 0.018));
      var cell = (rect.width - pad * 2) / 8;
      var lx = clientX - rect.left;
      var ly = clientY - rect.top;
      var c = Math.floor((lx - pad) / cell);
      var r = Math.floor((ly - pad) / cell);
      if (r < 0 || r >= 8 || c < 0 || c >= 8) return null;
      return { r: r, c: c, lx: lx, ly: ly, cell: cell };
    }

    canvas.onpointerdown = function (e) {
      if (paused) return;
      var hit = toCell(e.clientX, e.clientY);
      if (!hit) return;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      drag = { id: e.pointerId, r: hit.r, c: hit.c, sx: hit.lx, sy: hit.ly, swiped: false, cell: hit.cell };
    };

    canvas.onpointermove = function (e) {
      if (!drag || drag.swiped || drag.id !== e.pointerId || paused) return;
      var rect = canvas.getBoundingClientRect();
      var dx = (e.clientX - rect.left) - drag.sx;
      var dy = (e.clientY - rect.top) - drag.sy;
      var thresh = Math.max(12, drag.cell * 0.27);
      if (Math.abs(dx) >= thresh || Math.abs(dy) >= thresh) {
        drag.swiped = true;
        if (Math.abs(dx) > Math.abs(dy)) engine.swipeCell(drag.r, drag.c, 0, dx > 0 ? 1 : -1);
        else engine.swipeCell(drag.r, drag.c, dy > 0 ? 1 : -1, 0);
      }
    };

    canvas.onpointerup = function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      if (!drag.swiped && !paused) engine.tapCell(drag.r, drag.c);
      drag = null;
    };
  }

  var lastFrame = performance.now();
  function gameLoop(now) {
    var dt = (now - lastFrame) / 1000;
    lastFrame = now;

    if (currentRoute === 'play' && activeCanvas) {
      var gfx = GM.PROFILES[settings.graphicsQuality];
      var res = RM.getPreset(settings.resolution);
      if (!paused && engine.phase !== 'levelComplete' && engine.phase !== 'gameOver') {
        engine.update(dt, gfx, settings.crushEffectEnabled);
      }

      var cssW = activeCanvas.clientWidth || 320;
      var dpr = Math.min(gfx.maxDpr, Math.max(0.7, (window.devicePixelRatio || 1) * res.scale * 0.85));
      var px = Math.max(240, Math.round(cssW * dpr));
      if (activeCanvas.width !== px || activeCanvas.height !== px) {
        activeCanvas.width = px;
        activeCanvas.height = px;
      }

      var ctx = activeCanvas.getContext('2d');
      ctx.save();
      ctx.scale(px / cssW, px / cssW);
      ctx.clearRect(0, 0, cssW, cssW);

      var pad = Math.max(6, Math.round(cssW * 0.018));
      var inner = cssW - pad * 2;
      var cell = inner / 8;

      ctx.fillStyle = '#05191d';
      ctx.fillRect(0, 0, cssW, cssW);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, cssW - 4, cssW - 4);

      for (var r = 0; r < 8; r++) {
        for (var c = 0; c < 8; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#0a2a31' : '#0e353d';
          ctx.fillRect(pad + c * cell, pad + r * cell, cell, cell);
        }
      }

      if (engine.selected) {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.8;
        ctx.strokeRect(pad + engine.selected.c * cell + 2, pad + engine.selected.r * cell + 2, cell - 4, cell - 4);
      }

      for (var rr = 0; rr < 8; rr++) {
        for (var cc = 0; cc < 8; cc++) {
          var t = engine.grid[rr][cc];
          if (!t || t.scale <= 0.01) continue;
          var isSel = engine.selected && engine.selected.r === rr && engine.selected.c === cc;
          GB.drawItem(ctx, t.type, pad + (t.rx + 0.5) * cell, pad + (t.ry + 0.5) * cell, cell * 0.39 * t.scale, gfx, engine.clock, isSel);
        }
      }

      if (settings.crushEffectEnabled) {
        for (var pi = 0; pi < engine.particles.length; pi++) {
          var pt = engine.particles[pi];
          ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pad + pt.x * cell, pad + pt.y * cell, cell * 0.07, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }

    rafId = requestAnimationFrame(gameLoop);
  }

  window.addEventListener('resize', function () {
    if (currentRoute === 'play') renderApp();
  });

  renderApp();
  rafId = requestAnimationFrame(gameLoop);
})();
