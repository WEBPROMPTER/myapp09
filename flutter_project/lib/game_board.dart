import 'dart:math' as math;
import 'package:flame/events.dart';
import 'package:flame/game.dart';
import 'package:flutter/material.dart';
import 'graphics_manager.dart';
import 'sound_manager.dart';

/// Pakistani-themed Match-3 Tile Types (Zero Candy Crush candies!).
enum PakistaniItemType {
  mango,   // Chaunsa Golden Mango
  moon,    // Emerald Crescent Moon
  star,    // Radiant Mughal Star
  gem,     // Royal Peshawari Ruby Gem
  flower,  // Jasmine / Gulab Blossom
  diamond, // Koh-i-Noor Ice Diamond
}

class BoardTile {
  PakistaniItemType type;
  int row;
  int col;
  double renderX;
  double renderY;
  double scale;
  bool matched;

  BoardTile({
    required this.type,
    required this.row,
    required this.col,
    required this.renderX,
    required this.renderY,
    this.scale = 1.0,
    this.matched = false,
  });
}

class BlastParticle {
  double x;
  double y;
  double vx;
  double vy;
  double life;
  double maxLife;
  double radius;
  Color color;

  BlastParticle({
    required this.x,
    required this.y,
    required this.vx,
    required this.vy,
    required this.life,
    required this.radius,
    required this.color,
  }) : maxLife = life;
}

enum _BoardPhase {
  idle,
  swapping,
  reverting,
  clearing,
  falling,
  ended,
}

/// Flame Engine 8x8 Match-3 Game Board supporting both PC Mouse (click-drag &
/// click-two-tiles) and Mobile Touch (swipe) in one single codebase.
class MehranMatchGame extends FlameGame with PanDetector, TapDetector {
  static const int gridSize = 8;
  static const int movesPerLevel = 30;

  final GraphicsManager graphicsManager;
  final SoundManager soundManager;
  final VoidCallback onHudChanged;
  final VoidCallback onLevelComplete;
  final VoidCallback onGameOver;

  final math.Random _rng = math.Random();
  late List<List<BoardTile?>> _grid;
  final List<BlastParticle> _particles = [];

  int level = 1;
  int score = 0;
  int targetScore = 1500;
  int movesLeft = movesPerLevel;
  int combo = 0;

  _BoardPhase _phase = _BoardPhase.idle;
  (int, int)? _selectedCell;
  (int, int)? _dragOriginCell;
  Offset? _dragStartPos;
  bool _dragTriggered = false;

  (int, int)? _swapA;
  (int, int)? _swapB;
  double _clearTimer = 0;
  double _shineClock = 0;

  MehranMatchGame({
    required this.graphicsManager,
    required this.soundManager,
    required this.onHudChanged,
    required this.onLevelComplete,
    required this.onGameOver,
  });

  @override
  Color backgroundColor() => const Color(0x00000000);

  @override
  Future<void> onLoad() async {
    startLevel(1);
  }

  void startLevel(int newLevel) {
    level = newLevel;
    score = 0;
    movesLeft = movesPerLevel;
    combo = 0;
    targetScore = 1500 + (level - 1) * 750;
    _selectedCell = null;
    _particles.clear();
    _phase = _BoardPhase.idle;
    _initPlayableGrid();
    onHudChanged();
  }

  void _initPlayableGrid() {
    do {
      _grid = List.generate(
        gridSize,
        (r) => List.generate(gridSize, (c) {
          PakistaniItemType pick;
          do {
            pick = PakistaniItemType
                .values[_rng.nextInt(PakistaniItemType.values.length)];
          } while (_causesInitialMatch(r, c, pick));
          return BoardTile(
            type: pick,
            row: r,
            col: c,
            renderX: c.toDouble(),
            renderY: r.toDouble(),
          );
        }),
      );
    } while (!_hasAnyValidMove());
  }

  bool _causesInitialMatch(int r, int c, PakistaniItemType candidate) {
    if (c >= 2 &&
        _grid[r][c - 1]?.type == candidate &&
        _grid[r][c - 2]?.type == candidate) {
      return true;
    }
    if (r >= 2 &&
        _grid[r - 1][c]?.type == candidate &&
        _grid[r - 2][c]?.type == candidate) {
      return true;
    }
    return false;
  }

  double get _cellSize => math.min(size.x, size.y) / gridSize;
  double get _boardOffsetX => (size.x - _cellSize * gridSize) / 2;
  double get _boardOffsetY => (size.y - _cellSize * gridSize) / 2;

  (int, int)? _screenToCell(Offset pos) {
    final c = ((pos.dx - _boardOffsetX) / _cellSize).floor();
    final r = ((pos.dy - _boardOffsetY) / _cellSize).floor();
    if (r < 0 || r >= gridSize || c < 0 || c >= gridSize) return null;
    return (r, c);
  }

  // PC Click-First-Then-Click-Second Control + Mobile Tap Selection
  @override
  void onTapUp(TapUpInfo info) {
    if (_phase != _BoardPhase.idle) return;
    final cell = _screenToCell(info.eventPosition.widget.toOffset());
    if (cell == null) return;

    if (_selectedCell == null) {
      _selectedCell = cell;
      soundManager.playClick();
    } else if (_selectedCell == cell) {
      _selectedCell = null;
    } else if (_areAdjacent(_selectedCell!, cell)) {
      final first = _selectedCell!;
      _selectedCell = null;
      _attemptSwap(first, cell);
    } else {
      _selectedCell = cell;
      soundManager.playClick();
    }
  }

  // Mobile Touch Swipe + PC Mouse Click-and-Drag Control
  @override
  void onPanStart(DragStartInfo info) {
    if (_phase != _BoardPhase.idle) return;
    final pos = info.eventPosition.widget.toOffset();
    _dragOriginCell = _screenToCell(pos);
    _dragStartPos = pos;
    _dragTriggered = false;
  }

  @override
  void onPanUpdate(DragUpdateInfo info) {
    if (_phase != _BoardPhase.idle ||
        _dragTriggered ||
        _dragOriginCell == null ||
        _dragStartPos == null) {
      return;
    }
    final current = info.eventPosition.widget.toOffset();
    final dx = current.dx - _dragStartPos!.dx;
    final dy = current.dy - _dragStartPos!.dy;
    final threshold = _cellSize * 0.28;
    if (dx.abs() < threshold && dy.abs() < threshold) return;

    _dragTriggered = true;
    final (r, c) = _dragOriginCell!;
    int nr = r;
    int nc = c;
    if (dx.abs() > dy.abs()) {
      nc += dx > 0 ? 1 : -1;
    } else {
      nr += dy > 0 ? 1 : -1;
    }

    if (nr >= 0 && nr < gridSize && nc >= 0 && nc < gridSize) {
      _selectedCell = null;
      _attemptSwap((r, c), (nr, nc));
    }
  }

  bool _areAdjacent((int, int) a, (int, int) b) {
    return ((a.$1 - b.$1).abs() + (a.$2 - b.$2).abs()) == 1;
  }

  void _attemptSwap((int, int) a, (int, int) b) {
    _swapA = a;
    _swapB = b;
    _swapGridCells(a, b);
    soundManager.playSwap();
    _phase = _BoardPhase.swapping;
  }

  void _swapGridCells((int, int) a, (int, int) b) {
    final tileA = _grid[a.$1][a.$2];
    final tileB = _grid[b.$1][b.$2];
    _grid[a.$1][a.$2] = tileB;
    _grid[b.$1][b.$2] = tileA;
    if (tileA != null) {
      tileA.row = b.$1;
      tileA.col = b.$2;
    }
    if (tileB != null) {
      tileB.row = a.$1;
      tileB.col = a.$2;
    }
  }

  @override
  void update(double dt) {
    super.update(dt);
    _shineClock += dt;

    // Update Blast Particles (only active when Crush Effect is ON)
    for (int i = _particles.length - 1; i >= 0; i--) {
      final p = _particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.life -= dt;
      if (p.life <= 0) _particles.removeAt(i);
    }

    switch (_phase) {
      case _BoardPhase.idle:
      case _BoardPhase.ended:
        break;

      case _BoardPhase.swapping:
        if (_moveTilesTowardTargets(dt, graphicsManager.swapSpeed)) {
          final matches = _findAllMatches();
          if (matches.isEmpty) {
            // Invalid swap: smoothly revert without costing a move
            _swapGridCells(_swapA!, _swapB!);
            _phase = _BoardPhase.reverting;
          } else {
            movesLeft = math.max(0, movesLeft - 1);
            combo = 1;
            _triggerMatches(matches);
          }
        }
        break;

      case _BoardPhase.reverting:
        if (_moveTilesTowardTargets(dt, graphicsManager.swapSpeed)) {
          _phase = _BoardPhase.idle;
        }
        break;

      case _BoardPhase.clearing:
        _clearTimer -= dt;
        for (int r = 0; r < gridSize; r++) {
          for (int c = 0; c < gridSize; c++) {
            final t = _grid[r][c];
            if (t != null && t.matched) {
              t.scale = math.max(0.0, _clearTimer / 0.18);
            }
          }
        }
        if (_clearTimer <= 0) {
          _removeMatchedAndDropNewItems();
          _phase = _BoardPhase.falling;
        }
        break;

      case _BoardPhase.falling:
        if (_moveTilesTowardTargets(dt, graphicsManager.fallGravity)) {
          final cascadeMatches = _findAllMatches();
          if (cascadeMatches.isNotEmpty) {
            combo += 1;
            _triggerMatches(cascadeMatches);
          } else {
            combo = 0;
            onHudChanged();
            if (score >= targetScore) {
              _phase = _BoardPhase.ended;
              soundManager.playWin();
              onLevelComplete();
            } else if (movesLeft <= 0) {
              _phase = _BoardPhase.ended;
              onGameOver();
            } else {
              if (!_hasAnyValidMove()) {
                _initPlayableGrid();
              }
              _phase = _BoardPhase.idle;
            }
          }
        }
        break;
    }
  }

  bool _moveTilesTowardTargets(double dt, double speed) {
    bool allSettled = true;
    final step = speed * dt;
    for (int r = 0; r < gridSize; r++) {
      for (int c = 0; c < gridSize; c++) {
        final t = _grid[r][c];
        if (t == null) continue;
        final dx = t.col - t.renderX;
        final dy = t.row - t.renderY;
        if (dx.abs() > 0.01) {
          allSettled = false;
          t.renderX += dx.sign * math.min(dx.abs(), step);
        } else {
          t.renderX = t.col.toDouble();
        }
        if (dy.abs() > 0.01) {
          allSettled = false;
          t.renderY += dy.sign * math.min(dy.abs(), step);
        } else {
          t.renderY = t.row.toDouble();
        }
      }
    }
    return allSettled;
  }

  Set<(int, int)> _findAllMatches() {
    final matched = <(int, int)>{};

    // Horizontal 3+ matches
    for (int r = 0; r < gridSize; r++) {
      int run = 1;
      for (int c = 1; c <= gridSize; c++) {
        final same = c < gridSize &&
            _grid[r][c] != null &&
            _grid[r][c - 1] != null &&
            _grid[r][c]!.type == _grid[r][c - 1]!.type;
        if (same) {
          run++;
        } else {
          if (run >= 3) {
            for (int k = c - run; k < c; k++) {
              matched.add((r, k));
            }
          }
          run = 1;
        }
      }
    }

    // Vertical 3+ matches
    for (int c = 0; c < gridSize; c++) {
      int run = 1;
      for (int r = 1; r <= gridSize; r++) {
        final same = r < gridSize &&
            _grid[r][c] != null &&
            _grid[r - 1][c] != null &&
            _grid[r][c]!.type == _grid[r - 1][c]!.type;
        if (same) {
          run++;
        } else {
          if (run >= 3) {
            for (int k = r - run; k < r; k++) {
              matched.add((k, c));
            }
          }
          run = 1;
        }
      }
    }

    return matched;
  }

  void _triggerMatches(Set<(int, int)> matches) {
    final pointsEarned = matches.length * 50 * combo;
    score += pointsEarned;
    soundManager.playCrush(combo: combo);
    onHudChanged();

    for (final (r, c) in matches) {
      final tile = _grid[r][c];
      if (tile == null) continue;
      tile.matched = true;

      // Spawn blast explosion particles ONLY when Crush Effect is ON
      if (soundManager.crushEffectEnabled) {
        final cx = _boardOffsetX + (c + 0.5) * _cellSize;
        final cy = _boardOffsetY + (r + 0.5) * _cellSize;
        final count = graphicsManager.particlesPerTile;
        final baseColor = _primaryColorFor(tile.type);
        for (int i = 0; i < count; i++) {
          final angle = (2 * math.pi * i) / count + _rng.nextDouble() * 0.4;
          final speed = 55 + _rng.nextDouble() * 145;
          _particles.add(
            BlastParticle(
              x: cx,
              y: cy,
              vx: math.cos(angle) * speed,
              vy: math.sin(angle) * speed - 35,
              life: 0.38 + _rng.nextDouble() * 0.22,
              radius: _cellSize * (0.06 + _rng.nextDouble() * 0.06),
              color: baseColor,
            ),
          );
        }
      }
    }

    // When Crush Effect is OFF or Very Low graphics, instant snappy clear
    _clearTimer = soundManager.crushEffectEnabled ? 0.18 : 0.05;
    _phase = _BoardPhase.clearing;
  }

  void _removeMatchedAndDropNewItems() {
    for (int c = 0; c < gridSize; c++) {
      int writeRow = gridSize - 1;
      for (int r = gridSize - 1; r >= 0; r--) {
        final t = _grid[r][c];
        if (t != null && !t.matched) {
          _grid[writeRow][c] = t;
          t.row = writeRow;
          t.col = c;
          writeRow--;
        }
      }
      int spawnOffset = 1;
      while (writeRow >= 0) {
        final newType = PakistaniItemType
            .values[_rng.nextInt(PakistaniItemType.values.length)];
        _grid[writeRow][c] = BoardTile(
          type: newType,
          row: writeRow,
          col: c,
          renderX: c.toDouble(),
          renderY: -spawnOffset.toDouble(),
        );
        writeRow--;
        spawnOffset++;
      }
    }
  }

  bool _hasAnyValidMove() {
    for (int r = 0; r < gridSize; r++) {
      for (int c = 0; c < gridSize; c++) {
        if (c + 1 < gridSize) {
          _swapGridCells((r, c), (r, c + 1));
          final ok = _findAllMatches().isNotEmpty;
          _swapGridCells((r, c), (r, c + 1));
          if (ok) return true;
        }
        if (r + 1 < gridSize) {
          _swapGridCells((r, c), (r + 1, c));
          final ok = _findAllMatches().isNotEmpty;
          _swapGridCells((r, c), (r + 1, c));
          if (ok) return true;
        }
      }
    }
    return false;
  }

  @override
  void render(Canvas canvas) {
    super.render(canvas);
    final cell = _cellSize;
    final ox = _boardOffsetX;
    final oy = _boardOffsetY;
    final boardRect = Rect.fromLTWH(ox, oy, cell * gridSize, cell * gridSize);

    // Board Frame
    final boardBg = Paint()..color = const Color(0xDD061B1F);
    canvas.drawRRect(
      RRect.fromRectAndRadius(boardRect.inflate(6), const Radius.circular(18)),
      boardBg,
    );
    final borderPaint = Paint()
      ..color = const Color(0xFFD97706)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.5;
    canvas.drawRRect(
      RRect.fromRectAndRadius(boardRect.inflate(6), const Radius.circular(18)),
      borderPaint,
    );

    canvas.save();
    canvas.clipRRect(
      RRect.fromRectAndRadius(boardRect, const Radius.circular(12)),
    );

    // Alternating Checkerboard Cells
    for (int r = 0; r < gridSize; r++) {
      for (int c = 0; c < gridSize; c++) {
        final rect = Rect.fromLTWH(ox + c * cell, oy + r * cell, cell, cell);
        final alt = (r + c).isEven;
        canvas.drawRect(
          rect,
          Paint()
            ..color =
                alt ? const Color(0xFF0B2930) : const Color(0xFF0E333B),
        );
      }
    }

    // Selected Cell Highlight
    if (_selectedCell != null) {
      final (sr, sc) = _selectedCell!;
      final sRect =
          Rect.fromLTWH(ox + sc * cell + 2, oy + sr * cell + 2, cell - 4, cell - 4);
      canvas.drawRRect(
        RRect.fromRectAndRadius(sRect, const Radius.circular(10)),
        Paint()
          ..color = const Color(0xFFFDE047)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 3.0,
      );
    }

    // Render All Pakistani Items
    for (int r = 0; r < gridSize; r++) {
      for (int c = 0; c < gridSize; c++) {
        final tile = _grid[r][c];
        if (tile == null || tile.scale <= 0.01) continue;
        final cx = ox + (tile.renderX + 0.5) * cell;
        final cy = oy + (tile.renderY + 0.5) * cell;
        _drawPakistaniTile(canvas, tile.type, cx, cy, cell * 0.39 * tile.scale);
      }
    }

    // Render Crush Blast Particles
    if (soundManager.crushEffectEnabled) {
      for (final p in _particles) {
        final alpha = (p.life / p.maxLife).clamp(0.0, 1.0);
        canvas.drawCircle(
          Offset(p.x, p.y),
          p.radius,
          Paint()..color = p.color.withValues(alpha: alpha),
        );
      }
    }

    canvas.restore();
  }

  void _drawPakistaniTile(
    Canvas canvas,
    PakistaniItemType type,
    double cx,
    double cy,
    double r,
  ) {
    final baseColor = _primaryColorFor(type);

    // High / Ultra / Ultra HD Shadow & Glow
    if (graphicsManager.enableShadows) {
      canvas.drawCircle(
        Offset(cx, cy + r * 0.14),
        r * 0.92,
        Paint()..color = Colors.black38,
      );
    }
    if (graphicsManager.enableGlow) {
      canvas.drawCircle(
        Offset(cx, cy),
        r * 1.08,
        Paint()
          ..color = baseColor.withValues(alpha: 0.22)
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 8),
      );
    }

    final Paint fillPaint = Paint();
    if (graphicsManager.enableGradients) {
      fillPaint.shader = RadialGradient(
        center: const Alignment(-0.35, -0.35),
        radius: 1.1,
        colors: [_lightColorFor(type), baseColor, _darkColorFor(type)],
      ).createShader(Rect.fromCircle(center: Offset(cx, cy), radius: r));
    } else {
      fillPaint.color = baseColor;
    }

    switch (type) {
      case PakistaniItemType.mango:
        // Chaunsa Mango Curved Silhouette + Green Leaf
        final path = Path()
          ..moveTo(cx, cy - r * 0.92)
          ..cubicTo(
              cx + r * 0.95, cy - r * 0.75, cx + r * 0.85, cy + r * 0.65, cx - r * 0.15, cy + r * 0.92)
          ..cubicTo(
              cx - r * 0.85, cy + r * 0.75, cx - r * 0.85, cy - r * 0.45, cx, cy - r * 0.92);
        canvas.drawPath(path, fillPaint);
        final leaf = Path()
          ..moveTo(cx, cy - r * 0.88)
          ..quadraticBezierTo(cx + r * 0.45, cy - r * 1.15, cx + r * 0.62, cy - r * 0.75)
          ..quadraticBezierTo(cx + r * 0.25, cy - r * 0.68, cx, cy - r * 0.88);
        canvas.drawPath(leaf, Paint()..color = const Color(0xFF22C55E));
        break;

      case PakistaniItemType.moon:
        // Pakistani Hilal Crescent Moon
        final outer = Path()
          ..addOval(Rect.fromCircle(center: Offset(cx, cy), radius: r * 0.92));
        final cut = Path()
          ..addOval(Rect.fromCircle(
              center: Offset(cx + r * 0.36, cy - r * 0.14), radius: r * 0.76));
        final crescent = Path.combine(PathOperation.difference, outer, cut);
        canvas.drawPath(crescent, fillPaint);
        break;

      case PakistaniItemType.star:
        // 5-Pointed Sitara Star
        final star = Path();
        for (int i = 0; i < 10; i++) {
          final rad = i.isEven ? r * 0.98 : r * 0.44;
          final angle = -math.pi / 2 + (i * math.pi / 5);
          final px = cx + math.cos(angle) * rad;
          final py = cy + math.sin(angle) * rad;
          if (i == 0) {
            star.moveTo(px, py);
          } else {
            star.lineTo(px, py);
          }
        }
        star.close();
        canvas.drawPath(star, fillPaint);
        break;

      case PakistaniItemType.gem:
        // Octagonal Peshawari Ruby Gem
        final gem = Path();
        for (int i = 0; i < 8; i++) {
          final angle = (i * math.pi / 4) + math.pi / 8;
          final px = cx + math.cos(angle) * r * 0.92;
          final py = cy + math.sin(angle) * r * 0.92;
          if (i == 0) {
            gem.moveTo(px, py);
          } else {
            gem.lineTo(px, py);
          }
        }
        gem.close();
        canvas.drawPath(gem, fillPaint);
        break;

      case PakistaniItemType.flower:
        // 6-Petal Jasmine / Gulab Blossom
        for (int i = 0; i < 6; i++) {
          final angle = i * math.pi / 3;
          final px = cx + math.cos(angle) * r * 0.46;
          final py = cy + math.sin(angle) * r * 0.46;
          canvas.drawCircle(Offset(px, py), r * 0.44, fillPaint);
        }
        canvas.drawCircle(
          Offset(cx, cy),
          r * 0.28,
          Paint()..color = const Color(0xFFFEF08A),
        );
        break;

      case PakistaniItemType.diamond:
        // Classic Crown-Cut Koh-i-Noor Diamond
        final d = Path()
          ..moveTo(cx - r * 0.55, cy - r * 0.72)
          ..lineTo(cx + r * 0.55, cy - r * 0.72)
          ..lineTo(cx + r * 0.96, cy - r * 0.18)
          ..lineTo(cx, cy + r * 0.95)
          ..lineTo(cx - r * 0.96, cy - r * 0.18)
          ..close();
        canvas.drawPath(d, fillPaint);
        break;
    }

    // Specular Highlight on Ultra / Ultra HD
    if (graphicsManager.enableBevels) {
      final pulse = graphicsManager.enableUltraSpecular
          ? 0.28 + 0.10 * math.sin(_shineClock * 3.0)
          : 0.24;
      canvas.drawCircle(
        Offset(cx - r * 0.26, cy - r * 0.28),
        r * 0.22,
        Paint()..color = Colors.white.withValues(alpha: pulse),
      );
    }
  }

  Color _primaryColorFor(PakistaniItemType type) {
    switch (type) {
      case PakistaniItemType.mango:
        return const Color(0xFFFF8C00);
      case PakistaniItemType.moon:
        return const Color(0xFF10B981);
      case PakistaniItemType.star:
        return const Color(0xFFFACC15);
      case PakistaniItemType.gem:
        return const Color(0xFFF43F5E);
      case PakistaniItemType.flower:
        return const Color(0xFFD946EF);
      case PakistaniItemType.diamond:
        return const Color(0xFF38BDF8);
    }
  }

  Color _lightColorFor(PakistaniItemType type) {
    switch (type) {
      case PakistaniItemType.mango:
        return const Color(0xFFFDE047);
      case PakistaniItemType.moon:
        return const Color(0xFFA7F3D0);
      case PakistaniItemType.star:
        return const Color(0xFFFEF9C3);
      case PakistaniItemType.gem:
        return const Color(0xFFFECDD3);
      case PakistaniItemType.flower:
        return const Color(0xFFF5D0FE);
      case PakistaniItemType.diamond:
        return const Color(0xFFE0F2FE);
    }
  }

  Color _darkColorFor(PakistaniItemType type) {
    switch (type) {
      case PakistaniItemType.mango:
        return const Color(0xFFC2410C);
      case PakistaniItemType.moon:
        return const Color(0xFF065F46);
      case PakistaniItemType.star:
        return const Color(0xFFA16207);
      case PakistaniItemType.gem:
        return const Color(0xFF9F1239);
      case PakistaniItemType.flower:
        return const Color(0xFF701A75);
      case PakistaniItemType.diamond:
        return const Color(0xFF0369A1);
    }
  }
}
