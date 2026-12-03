(function () {
  window.Mehran = window.Mehran || {};

  var ORDER = ['veryLow', 'low', 'medium', 'high', 'ultra', 'ultraHd'];

  var PROFILES = {
    veryLow: {
      id: 'veryLow', labelKey: 'gfxVeryLow',
      gradients: false, bevels: false, shadows: false, glow: false, sheen: false,
      particles: 4, swapDur: 0.09, fallSpeed: 18, maxDpr: 1.0
    },
    low: {
      id: 'low', labelKey: 'gfxLow',
      gradients: true, bevels: false, shadows: false, glow: false, sheen: false,
      particles: 6, swapDur: 0.13, fallSpeed: 15, maxDpr: 1.0
    },
    medium: {
      id: 'medium', labelKey: 'gfxMedium',
      gradients: true, bevels: true, shadows: false, glow: false, sheen: false,
      particles: 10, swapDur: 0.16, fallSpeed: 13, maxDpr: 1.35
    },
    high: {
      id: 'high', labelKey: 'gfxHigh',
      gradients: true, bevels: true, shadows: true, glow: false, sheen: false,
      particles: 14, swapDur: 0.18, fallSpeed: 12, maxDpr: 1.75
    },
    ultra: {
      id: 'ultra', labelKey: 'gfxUltra',
      gradients: true, bevels: true, shadows: true, glow: true, sheen: false,
      particles: 20, swapDur: 0.19, fallSpeed: 11.5, maxDpr: 2.25
    },
    ultraHd: {
      id: 'ultraHd', labelKey: 'gfxUltraHd',
      gradients: true, bevels: true, shadows: true, glow: true, sheen: true,
      particles: 28, swapDur: 0.2, fallSpeed: 11.5, maxDpr: 3.0
    }
  };

  function detectOptimalQuality() {
    var ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
    var match = ua.match(/Android\s+(\d+)/i);
    if (match) {
      var ver = parseInt(match[1], 10);
      // Android 5.0 (API 21), 6.0, 7.0 -> Very Low automatically for zero lag!
      if (ver <= 7) return 'veryLow';
      if (ver <= 9) return 'low';
      if (ver <= 12) return 'medium';
      if (ver === 13) return 'high';
      // Android 14, 15, 16, 17, 18, 19, 20+ -> Ultra
      return 'ultra';
    }
    var cores = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 4;
    if (cores <= 2) return 'veryLow';
    return cores >= 6 ? 'ultra' : 'high';
  }

  window.Mehran.GraphicsManager = {
    ORDER: ORDER,
    PROFILES: PROFILES,
    detectOptimalQuality: detectOptimalQuality
  };
})();
