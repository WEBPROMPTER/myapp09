(function () {
  window.Mehran = window.Mehran || {};

  var ITEMS = ['mango', 'moon', 'star', 'gem', 'flower', 'diamond'];

  // Deterministic per-level mission: crush N of specific treasures (identical on every replay).
  function generateLevelTargets(lvl) {
    var level = Math.max(1, Math.floor(lvl));
    var a = (level * 7919 + 1013) >>> 0;
    function rand() {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    var pool = ITEMS.slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    var count = level < 3 ? 2 : 3;
    var base = Math.min(22, 6 + level);
    var out = [];
    for (var k = 0; k < count; k++) {
      out.push({ item: pool[k], required: Math.min(23, base + (k === 1 ? 1 : 0)), collected: 0 });
    }
    return out;
  }

  function targetsComplete(targets) {
    if (!targets || !targets.length) return false;
    for (var i = 0; i < targets.length; i++) {
      if (targets[i].collected < targets[i].required) return false;
    }
    return true;
  }

  function targetsPercent(targets) {
    var req = 0, got = 0;
    if (!targets) return 0;
    for (var i = 0; i < targets.length; i++) {
      req += targets[i].required;
      got += Math.min(targets[i].collected, targets[i].required);
    }
    return Math.min(100, Math.round((got / Math.max(1, req)) * 100));
  }
  var PALETTES = {
    mango:   { light: '#FEF08A', main: '#FF8C00', dark: '#C2410C', stroke: '#FFEDD5', glow: 'rgba(255,145,0,0.55)' },
    moon:    { light: '#A7F3D0', main: '#10B981', dark: '#065F46', stroke: '#ECFDF5', glow: 'rgba(16,185,129,0.55)' },
    star:    { light: '#FEF9C3', main: '#FACC15', dark: '#A16207', stroke: '#FFFBEB', glow: 'rgba(250,204,21,0.55)' },
    gem:     { light: '#FECDD3', main: '#F43F5E', dark: '#9F1239', stroke: '#FFE4E6', glow: 'rgba(244,63,94,0.55)' },
    flower:  { light: '#F5D0FE', main: '#D946EF', dark: '#701A75', stroke: '#FAE8FF', glow: 'rgba(217,70,239,0.55)' },
    diamond: { light: '#E0F2FE', main: '#38BDF8', dark: '#0369A1', stroke: '#F0F9FF', glow: 'rgba(56,189,248,0.58)' }
  };

  function drawItem(ctx, item, cx, cy, r, gfx, clock, selected) {
    if (r <= 1) return;
    var pal = PALETTES[item];
    ctx.save();
    ctx.translate(cx, cy);
    if (selected) {
      var s = 1 + Math.sin(clock * 8) * 0.06;
      ctx.scale(s, s);
    }

    if (gfx.glow) {
      ctx.shadowColor = selected ? '#FDE047' : pal.glow;
      ctx.shadowBlur = r * 0.45;
    } else if (gfx.shadows) {
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = r * 0.16;
      ctx.shadowOffsetY = r * 0.12;
    }

    if (gfx.gradients) {
      var grad = ctx.createRadialGradient(-r * 0.28, -r * 0.3, r * 0.08, 0, 0, r * 1.05);
      grad.addColorStop(0, pal.light);
      grad.addColorStop(0.55, pal.main);
      grad.addColorStop(1, pal.dark);
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = pal.main;
    }

    ctx.strokeStyle = gfx.bevels ? pal.stroke : pal.dark;
    ctx.lineWidth = Math.max(1.2, r * 0.065);

    var i, angle, px, py;
    if (item === 'mango') {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.86);
      ctx.bezierCurveTo(r * 0.92, -r * 0.72, r * 0.84, r * 0.56, -r * 0.14, r * 0.9);
      ctx.bezierCurveTo(-r * 0.78, r * 0.76, -r * 0.82, -r * 0.42, 0, -r * 0.86);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, -r * 0.84);
      ctx.quadraticCurveTo(r * 0.46, -r * 1.12, r * 0.64, -r * 0.74);
      ctx.quadraticCurveTo(r * 0.26, -r * 0.62, 0, -r * 0.84);
      ctx.fillStyle = '#22C55E';
      ctx.fill();
    } else if (item === 'moon') {
      ctx.beginPath();
      ctx.arc(-r * 0.04, 0, r * 0.88, 0.52, Math.PI * 2 - 0.52, false);
      ctx.arc(r * 0.34, -r * 0.08, r * 0.68, Math.PI * 2 - 0.78, 0.78, true);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();
    } else if (item === 'star') {
      ctx.beginPath();
      for (i = 0; i < 10; i++) {
        var rad = i % 2 === 0 ? r * 0.96 : r * 0.44;
        angle = -Math.PI / 2 + (i * Math.PI) / 5;
        px = Math.cos(angle) * rad;
        py = Math.sin(angle) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();
    } else if (item === 'gem') {
      ctx.beginPath();
      for (i = 0; i < 8; i++) {
        angle = (i * Math.PI) / 4 + Math.PI / 8;
        px = Math.cos(angle) * r * 0.92;
        py = Math.sin(angle) * r * 0.92;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();
    } else if (item === 'flower') {
      ctx.beginPath();
      for (i = 0; i < 6; i++) {
        angle = (i * Math.PI * 2) / 6;
        px = Math.cos(angle) * r * 0.44;
        py = Math.sin(angle) * r * 0.44;
        ctx.moveTo(px + r * 0.42, py);
        ctx.arc(px, py, r * 0.42, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = '#FEF08A';
      ctx.fill();
    } else if (item === 'diamond') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.52, -r * 0.74);
      ctx.lineTo(r * 0.52, -r * 0.74);
      ctx.lineTo(r * 0.94, -r * 0.18);
      ctx.lineTo(0, r * 0.92);
      ctx.lineTo(-r * 0.94, -r * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();
    }

    if (gfx.bevels) {
      ctx.beginPath();
      ctx.arc(-r * 0.24, -r * 0.26, r * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = gfx.sheen ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.25)';
      ctx.fill();
    }
    ctx.restore();
  }

  function BoardEngine(onHudChange) {
    this.gridSize = 8;
    this.movesPerLevel = 30;
    this.onHudChange = onHudChange;
    this.grid = [];
    this.particles = [];
    this.level = 1;
    this.score = 0;
    this.targetScore = 1500;
    this.movesLeft = 30;
    this.combo = 0;
    this.streak = 0;
    this.praiseTier = 0;
    this.praiseTimer = 0;
    this.targets = [];
    this.phase = 'idle';
    this.selected = null;
    this.swapPair = null;
    this.clearTimer = 0;
    this.clock = 0;
    this.startLevel(1);
  }

  BoardEngine.prototype.randomType = function () {
    return ITEMS[Math.floor(Math.random() * ITEMS.length)];
  };

  BoardEngine.prototype.startLevel = function (lvl) {
    this.level = Math.max(1, lvl);
    this.score = 0;
    this.targetScore = 1500 + (this.level - 1) * 750;
    this.movesLeft = this.movesPerLevel;
    this.combo = 0;
    this.streak = 0;
    this.praiseTier = 0;
    this.praiseTimer = 0;
    this.targets = generateLevelTargets(this.level);
    this.phase = 'idle';
    this.selected = null;
    this.particles = [];
    this.buildPlayableGrid();
    this.notify();
  };

  BoardEngine.prototype.buildPlayableGrid = function () {
    var guard = 0;
    do {
      guard++;
      this.grid = [];
      for (var r = 0; r < 8; r++) {
        this.grid[r] = [];
        for (var c = 0; c < 8; c++) {
          var pick;
          do {
            pick = this.randomType();
          } while (
            (c >= 2 && this.grid[r][c - 1].type === pick && this.grid[r][c - 2].type === pick) ||
            (r >= 2 && this.grid[r - 1][c].type === pick && this.grid[r - 2][c].type === pick)
          );
          this.grid[r][c] = { type: pick, row: r, col: c, rx: c, ry: r, scale: 1, matched: false };
        }
      }
    } while (!this.hasValidMove() && guard < 40);
  };

  BoardEngine.prototype.swapCells = function (a, b) {
    var tA = this.grid[a.r][a.c];
    var tB = this.grid[b.r][b.c];
    this.grid[a.r][a.c] = tB;
    this.grid[b.r][b.c] = tA;
    if (tA) { tA.row = b.r; tA.col = b.c; }
    if (tB) { tB.row = a.r; tB.col = a.c; }
  };

  BoardEngine.prototype.tapCell = function (r, c) {
    if (this.phase !== 'idle') return;
    if (!this.selected) {
      this.selected = { r: r, c: c };
      window.Mehran.SoundManager.playClick();
      return;
    }
    if (this.selected.r === r && this.selected.c === c) {
      this.selected = null;
      return;
    }
    if (Math.abs(this.selected.r - r) + Math.abs(this.selected.c - c) === 1) {
      var from = this.selected;
      this.selected = null;
      this.beginSwap(from, { r: r, c: c });
    } else {
      this.selected = { r: r, c: c };
      window.Mehran.SoundManager.playClick();
    }
  };

  BoardEngine.prototype.swipeCell = function (r, c, dr, dc) {
    if (this.phase !== 'idle') return;
    var nr = r + dr;
    var nc = c + dc;
    if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) return;
    this.selected = null;
    this.beginSwap({ r: r, c: c }, { r: nr, c: nc });
  };

  BoardEngine.prototype.beginSwap = function (a, b) {
    this.swapPair = [a, b];
    this.swapCells(a, b);
    window.Mehran.SoundManager.playSwap();
    this.phase = 'swapping';
  };

  BoardEngine.prototype.findMatches = function () {
    var map = {};
    var out = [];
    function add(r, c) {
      var k = r + ',' + c;
      if (!map[k]) { map[k] = true; out.push({ r: r, c: c }); }
    }
    var r, c, run, k;
    for (r = 0; r < 8; r++) {
      run = 1;
      for (c = 1; c <= 8; c++) {
        if (c < 8 && this.grid[r][c] && this.grid[r][c - 1] && this.grid[r][c].type === this.grid[r][c - 1].type) {
          run++;
        } else {
          if (run >= 3) { for (k = c - run; k < c; k++) add(r, k); }
          run = 1;
        }
      }
    }
    for (c = 0; c < 8; c++) {
      run = 1;
      for (r = 1; r <= 8; r++) {
        if (r < 8 && this.grid[r][c] && this.grid[r - 1][c] && this.grid[r][c].type === this.grid[r - 1][c].type) {
          run++;
        } else {
          if (run >= 3) { for (k = r - run; k < r; k++) add(k, c); }
          run = 1;
        }
      }
    }
    return out;
  };

  BoardEngine.prototype.hasValidMove = function () {
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        if (c + 1 < 8) {
          this.swapCells({ r: r, c: c }, { r: r, c: c + 1 });
          var okH = this.findMatches().length > 0;
          this.swapCells({ r: r, c: c }, { r: r, c: c + 1 });
          if (okH) return true;
        }
        if (r + 1 < 8) {
          this.swapCells({ r: r, c: c }, { r: r + 1, c: c });
          var okV = this.findMatches().length > 0;
          this.swapCells({ r: r, c: c }, { r: r + 1, c: c });
          if (okV) return true;
        }
      }
    }
    return false;
  };

  BoardEngine.prototype.stepPositions = function (dt, speed) {
    var settled = true;
    var step = speed * dt;
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var t = this.grid[r][c];
        if (!t) continue;
        var dx = t.col - t.rx;
        var dy = t.row - t.ry;
        if (Math.abs(dx) > 0.01) {
          settled = false;
          t.rx += (dx > 0 ? 1 : -1) * Math.min(Math.abs(dx), step);
        } else t.rx = t.col;
        if (Math.abs(dy) > 0.01) {
          settled = false;
          t.ry += (dy > 0 ? 1 : -1) * Math.min(Math.abs(dy), step);
        } else t.ry = t.row;
      }
    }
    return settled;
  };

  BoardEngine.prototype.triggerMatches = function (matches, gfx, crushEffect) {
    this.score += matches.length * 50 * this.combo;
    var encouragementChain = Math.max(this.streak, this.combo);
    this.praiseTier = encouragementChain >= 6 ? 4 : encouragementChain === 5 ? 3 : encouragementChain === 4 ? 2 : encouragementChain === 3 ? 1 : 0;
    if (this.praiseTier > 0) this.praiseTimer = 1.25;
    window.Mehran.SoundManager.playCrush(this.combo);
    for (var i = 0; i < matches.length; i++) {
      var m = matches[i];
      var tile = this.grid[m.r][m.c];
      if (!tile) continue;
      tile.matched = true;
      for (var ti = 0; ti < this.targets.length; ti++) {
        if (this.targets[ti].item === tile.type && this.targets[ti].collected < this.targets[ti].required) {
          this.targets[ti].collected++;
          break;
        }
      }
      if (crushEffect) {
        var pal = PALETTES[tile.type];
        for (var p = 0; p < gfx.particles; p++) {
          var ang = (Math.PI * 2 * p) / gfx.particles + Math.random() * 0.4;
          var spd = 1.6 + Math.random() * 3.8;
          this.particles.push({
            x: m.c + 0.5, y: m.r + 0.5,
            vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.0,
            life: 0.4, maxLife: 0.4, color: p % 2 === 0 ? pal.light : pal.main
          });
        }
      } else {
        tile.scale = 0;
      }
    }
    this.clearTimer = crushEffect ? 0.18 : 0.03;
    this.phase = 'clearing';
    this.notify();
  };

  BoardEngine.prototype.collapseAndSpawn = function () {
    for (var c = 0; c < 8; c++) {
      var writeRow = 7;
      for (var r = 7; r >= 0; r--) {
        var t = this.grid[r][c];
        if (t && !t.matched) {
          this.grid[writeRow][c] = t;
          t.row = writeRow;
          t.col = c;
          writeRow--;
        }
      }
      var spawn = 1;
      while (writeRow >= 0) {
        this.grid[writeRow][c] = {
          type: this.randomType(),
          row: writeRow, col: c, rx: c, ry: -spawn, scale: 1, matched: false
        };
        writeRow--;
        spawn++;
      }
    }
  };

  BoardEngine.prototype.update = function (dt, gfx, crushEffect) {
    var safeDt = Math.min(dt, 0.05);
    this.clock += safeDt;

    if (this.praiseTimer > 0) {
      this.praiseTimer = Math.max(0, this.praiseTimer - safeDt);
      if (this.praiseTimer === 0) {
        this.praiseTier = 0;
        this.notify();
      }
    }

    for (var i = this.particles.length - 1; i >= 0; i--) {
      var pt = this.particles[i];
      pt.x += pt.vx * safeDt;
      pt.y += pt.vy * safeDt;
      pt.vy += 9.0 * safeDt;
      pt.life -= safeDt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    var swapSpeed = 1 / Math.max(0.05, gfx.swapDur);

    if (this.phase === 'swapping') {
      if (this.stepPositions(safeDt, swapSpeed)) {
        var matches = this.findMatches();
        if (matches.length === 0) {
          this.swapCells(this.swapPair[0], this.swapPair[1]);
          this.streak = 0;
          this.praiseTier = 0;
          this.praiseTimer = 0;
          this.phase = 'reverting';
          this.notify();
        } else {
          this.movesLeft = Math.max(0, this.movesLeft - 1);
          this.combo = 1;
          this.streak++;
          this.triggerMatches(matches, gfx, crushEffect);
        }
      }
    } else if (this.phase === 'reverting') {
      if (this.stepPositions(safeDt, swapSpeed)) this.phase = 'idle';
    } else if (this.phase === 'clearing') {
      this.clearTimer -= safeDt;
      for (var r = 0; r < 8; r++) {
        for (var c = 0; c < 8; c++) {
          var tile = this.grid[r][c];
          if (tile && tile.matched) {
            tile.scale = crushEffect ? Math.max(0, this.clearTimer / 0.18) : 0;
          }
        }
      }
      if (this.clearTimer <= 0) {
        this.collapseAndSpawn();
        this.phase = 'falling';
      }
    } else if (this.phase === 'falling') {
      if (this.stepPositions(safeDt, gfx.fallSpeed)) {
        var nextM = this.findMatches();
        if (nextM.length > 0) {
          this.combo++;
          this.triggerMatches(nextM, gfx, crushEffect);
        } else {
          this.combo = 0;
          if (this.score >= this.targetScore) {
            this.score += this.movesLeft * 40;
            this.phase = 'levelComplete';
            window.Mehran.SoundManager.playWin();
            this.notify();
          } else if (this.movesLeft <= 0) {
            this.phase = 'gameOver';
            this.notify();
          } else {
            if (!this.hasValidMove()) this.buildPlayableGrid();
            this.phase = 'idle';
            this.notify();
          }
        }
      }
    }
  };

  BoardEngine.prototype.notify = function () {
    if (this.onHudChange) this.onHudChange();
  };

  window.Mehran.GameBoard = {
    ITEMS: ITEMS,
    drawItem: drawItem,
    BoardEngine: BoardEngine,
    generateLevelTargets: generateLevelTargets,
    targetsPercent: targetsPercent
  };
})();
