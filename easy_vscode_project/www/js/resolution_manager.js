(function () {
  window.Mehran = window.Mehran || {};

  var PRESETS = [
    { id: '640x480', width: 640, height: 480, labelKey: 'res_640x480', scale: 0.65 },
    { id: '800x600', width: 800, height: 600, labelKey: 'res_800x600', scale: 0.8 },
    { id: '1280x720', width: 1280, height: 720, labelKey: 'res_1280x720', scale: 1.0 },
    { id: '1280x1024', width: 1280, height: 1024, labelKey: 'res_1280x1024', scale: 1.15, isDefault: true },
    { id: '1366x768', width: 1366, height: 768, labelKey: 'res_1366x768', scale: 1.08 },
    { id: '1920x1080', width: 1920, height: 1080, labelKey: 'res_1920x1080', scale: 1.45 },
    { id: '2560x1440', width: 2560, height: 1440, labelKey: 'res_2560x1440', scale: 1.85 },
    { id: '3840x2160', width: 3840, height: 2160, labelKey: 'res_3840x2160', scale: 2.4 }
  ];

  window.Mehran.ResolutionManager = {
    DEFAULT_ID: '1280x1024',
    PRESETS: PRESETS,
    getPreset: function (id) {
      for (var i = 0; i < PRESETS.length; i++) {
        if (PRESETS[i].id === id) return PRESETS[i];
      }
      return PRESETS[3]; // 1280x1024 (5:4 Default)
    },
    computeLayout: function (vw, vh) {
      var aspect = vw / Math.max(1, vh);
      var isLandscape = aspect >= 1.12 && vw >= 680;
      if (isLandscape) {
        var hudW = Math.min(280, Math.max(205, Math.floor(vw * 0.23)));
        var boardPx = Math.max(240, Math.floor(Math.min(vw - hudW - 56, vh - 36)));
        return { isLandscape: true, hudWidth: hudW, boardSize: boardPx };
      } else {
        var topReserve = vh < 620 ? 210 : 246;
        var bottomReserve = vh < 620 ? 24 : 54;
        var boardPortrait = Math.max(220, Math.floor(Math.min(vw - 8, vh - topReserve - bottomReserve)));
        return { isLandscape: false, hudWidth: boardPortrait, boardSize: boardPortrait };
      }
    }
  };
})();
