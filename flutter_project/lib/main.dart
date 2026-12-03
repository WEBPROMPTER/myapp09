import 'package:flame/game.dart';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'game_board.dart';
import 'graphics_manager.dart';
import 'language_manager.dart';
import 'resolution_manager.dart';
import 'settings.dart';
import 'sound_manager.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  final languageManager = LanguageManager();
  final resolutionManager = ResolutionManager();
  final graphicsManager = GraphicsManager();
  final soundManager = SoundManager();

  await Future.wait([
    languageManager.init(),
    resolutionManager.init(),
    graphicsManager.init(),
    soundManager.init(),
  ]);

  runApp(
    JewelsOfMehranApp(
      languageManager: languageManager,
      resolutionManager: resolutionManager,
      graphicsManager: graphicsManager,
      soundManager: soundManager,
    ),
  );
}

enum _AppRoute {
  home,
  play,
  settings,
  resolution,
  language,
}

class JewelsOfMehranApp extends StatefulWidget {
  final LanguageManager languageManager;
  final ResolutionManager resolutionManager;
  final GraphicsManager graphicsManager;
  final SoundManager soundManager;

  const JewelsOfMehranApp({
    super.key,
    required this.languageManager,
    required this.resolutionManager,
    required this.graphicsManager,
    required this.soundManager,
  });

  @override
  State<JewelsOfMehranApp> createState() => _JewelsOfMehranAppState();
}

class _JewelsOfMehranAppState extends State<JewelsOfMehranApp> {
  static const String _bestScoreKey = 'best_score_v1';

  _AppRoute _route = _AppRoute.home;
  _AppRoute _previousRoute = _AppRoute.home;
  late MehranMatchGame _game;
  int _bestScore = 0;
  bool _showLevelComplete = false;
  bool _showGameOver = false;

  @override
  void initState() {
    super.initState();
    _loadBestScore();
    _game = MehranMatchGame(
      graphicsManager: widget.graphicsManager,
      soundManager: widget.soundManager,
      onHudChanged: () {
        if (_game.score > _bestScore) {
          _bestScore = _game.score;
          _saveBestScore(_bestScore);
        }
        if (mounted) setState(() {});
      },
      onLevelComplete: () {
        if (mounted) setState(() => _showLevelComplete = true);
      },
      onGameOver: () {
        if (mounted) setState(() => _showGameOver = true);
      },
    );
  }

  Future<void> _loadBestScore() async {
    final prefs = await SharedPreferences.getInstance();
    setState(() {
      _bestScore = prefs.getInt(_bestScoreKey) ?? 0;
    });
  }

  Future<void> _saveBestScore(int value) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_bestScoreKey, value);
  }

  void _navigate(_AppRoute next) {
    setState(() {
      _previousRoute = _route;
      _route = next;
    });
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: Listenable.merge([
        widget.languageManager,
        widget.resolutionManager,
        widget.graphicsManager,
        widget.soundManager,
      ]),
      builder: (context, _) {
        return MaterialApp(
          debugShowCheckedModeBanner: false,
          title: widget.languageManager.tr('gameTitle'),
          theme: ThemeData.dark(useMaterial3: true).copyWith(
            scaffoldBackgroundColor: const Color(0xFF071E22),
          ),
          home: _buildActiveScreen(),
        );
      },
    );
  }

  Widget _buildActiveScreen() {
    switch (_route) {
      case _AppRoute.home:
        return _buildHomeScreen();
      case _AppRoute.play:
        return _buildGameScreen();
      case _AppRoute.settings:
        return SettingsScreen(
          languageManager: widget.languageManager,
          resolutionManager: widget.resolutionManager,
          soundManager: widget.soundManager,
          graphicsManager: widget.graphicsManager,
          onBack: () => setState(() => _route = _AppRoute.home),
          onOpenResolution: () => _navigate(_AppRoute.resolution),
          onOpenLanguage: () => _navigate(_AppRoute.language),
        );
      case _AppRoute.resolution:
        return ResolutionSelectionScreen(
          languageManager: widget.languageManager,
          resolutionManager: widget.resolutionManager,
          soundManager: widget.soundManager,
          onBack: () => setState(() => _route = _previousRoute),
        );
      case _AppRoute.language:
        return LanguageSelectionScreen(
          languageManager: widget.languageManager,
          soundManager: widget.soundManager,
          onBack: () => setState(() => _route = _previousRoute),
        );
    }
  }

  Widget _buildHomeScreen() {
    final tr = widget.languageManager.tr;
    return Directionality(
      textDirection: widget.languageManager.textDirection,
      child: Scaffold(
        body: Container(
          width: double.infinity,
          height: double.infinity,
          decoration: const BoxDecoration(
            gradient: RadialGradient(
              center: Alignment(0, -0.25),
              radius: 1.15,
              colors: [
                Color(0xFF114B5F),
                Color(0xFF08252B),
                Color(0xFF041215),
              ],
            ),
          ),
          child: SafeArea(
            child: Center(
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(24),
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 480),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      // Pakistani Star-and-Crescent Jewel Emblem
                      Container(
                        width: 96,
                        height: 96,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          gradient: const LinearGradient(
                            colors: [Color(0xFFFDE047), Color(0xFFD97706)],
                          ),
                          boxShadow: widget.graphicsManager.enableGlow
                              ? const [
                                  BoxShadow(
                                    color: Color(0x88F59E0B),
                                    blurRadius: 28,
                                    spreadRadius: 4,
                                  ),
                                ]
                              : null,
                        ),
                        child: const Icon(
                          Icons.auto_awesome_rounded,
                          size: 52,
                          color: Color(0xFF071E22),
                        ),
                      ),
                      const SizedBox(height: 20),
                      Text(
                        tr('gameTitle'),
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                          fontSize: 38,
                          fontWeight: FontWeight.w900,
                          color: Color(0xFFFDE68A),
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        tr('gameSubtitle'),
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                          fontSize: 16,
                          color: Colors.white70,
                        ),
                      ),
                      const SizedBox(height: 16),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 18,
                          vertical: 8,
                        ),
                        decoration: BoxDecoration(
                          color: Colors.black26,
                          borderRadius: BorderRadius.circular(24),
                          border: Border.all(color: const Color(0x55F59E0B)),
                        ),
                        child: Text(
                          '${tr('bestScore')}: $_bestScore',
                          style: const TextStyle(
                            color: Color(0xFFFDE68A),
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                      const SizedBox(height: 32),
                      _MenuActionButton(
                        icon: Icons.play_arrow_rounded,
                        label: tr('play'),
                        primary: true,
                        onTap: () {
                          widget.soundManager.playClick();
                          _showLevelComplete = false;
                          _showGameOver = false;
                          _game.startLevel(_game.level);
                          _navigate(_AppRoute.play);
                        },
                      ),
                      const SizedBox(height: 14),
                      _MenuActionButton(
                        icon: Icons.settings_rounded,
                        label: tr('settings'),
                        onTap: () {
                          widget.soundManager.playClick();
                          _navigate(_AppRoute.settings);
                        },
                      ),
                      const SizedBox(height: 14),
                      _MenuActionButton(
                        icon: Icons.aspect_ratio_rounded,
                        label: tr('resolution'),
                        onTap: () {
                          widget.soundManager.playClick();
                          _navigate(_AppRoute.resolution);
                        },
                      ),
                      const SizedBox(height: 14),
                      _MenuActionButton(
                        icon: Icons.language_rounded,
                        label: tr('language'),
                        onTap: () {
                          widget.soundManager.playClick();
                          _navigate(_AppRoute.language);
                        },
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// Auto-fits cleanly to 5:4 square screens (1280x1024 Default), 16:9
  /// widescreens, and portrait mobile phones without black bars or clipping.
  Widget _buildGameScreen() {
    final tr = widget.languageManager.tr;
    return Directionality(
      textDirection: widget.languageManager.textDirection,
      child: Scaffold(
        body: Container(
          width: double.infinity,
          height: double.infinity,
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [Color(0xFF0A2E36), Color(0xFF05161A)],
            ),
          ),
          child: SafeArea(
            child: LayoutBuilder(
              builder: (context, constraints) {
                final size = Size(constraints.maxWidth, constraints.maxHeight);
                // On 5:4 (1280x1024) or 16:9 landscape, place HUD beside board;
                // on portrait phones, stack HUD cleanly above board.
                final sideBySide = size.width >= size.height * 1.05;
                final boardPx = widget.resolutionManager.computeBoardSize(
                  size,
                  sideBySideHud: sideBySide,
                );

                final boardWidget = SizedBox(
                  width: boardPx,
                  height: boardPx,
                  child: GameWidget(game: _game),
                );

                return Stack(
                  children: [
                    Center(
                      child: sideBySide
                          ? Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                SizedBox(
                                  width: (size.width - boardPx - 36)
                                      .clamp(190.0, 310.0),
                                  child: _buildHudPanel(tr, vertical: true),
                                ),
                                const SizedBox(width: 20),
                                boardWidget,
                              ],
                            )
                          : Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Padding(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 14,
                                  ),
                                  child: _buildHudPanel(tr, vertical: false),
                                ),
                                const SizedBox(height: 10),
                                boardWidget,
                              ],
                            ),
                    ),
                    if (_showLevelComplete) _buildEndOverlay(tr, won: true),
                    if (_showGameOver) _buildEndOverlay(tr, won: false),
                  ],
                );
              },
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildHudPanel(String Function(String) tr, {required bool vertical}) {
    final stats = [
      _StatChip(label: tr('level'), value: '${_game.level}'),
      _StatChip(
        label: tr('score'),
        value: '${_game.score} / ${_game.targetScore}',
      ),
      _StatChip(label: tr('moves'), value: '${_game.movesLeft}'),
    ];

    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: const Color(0xCC082227),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: const Color(0x66F59E0B)),
      ),
      child: vertical
          ? Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  tr('gameTitle'),
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    fontSize: 22,
                    fontWeight: FontWeight.bold,
                    color: Color(0xFFFDE68A),
                  ),
                ),
                const SizedBox(height: 16),
                ...stats.map(
                  (s) => Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: s,
                  ),
                ),
                const SizedBox(height: 10),
                ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF0F4C5C),
                    foregroundColor: Colors.white,
                  ),
                  onPressed: () {
                    widget.soundManager.playClick();
                    _game.startLevel(_game.level);
                  },
                  icon: const Icon(Icons.refresh_rounded),
                  label: Text(tr('restart')),
                ),
                const SizedBox(height: 8),
                ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFFF59E0B),
                    foregroundColor: const Color(0xFF071E22),
                  ),
                  onPressed: () {
                    widget.soundManager.playClick();
                    setState(() => _route = _AppRoute.home);
                  },
                  icon: const Icon(Icons.home_rounded),
                  label: Text(tr('home')),
                ),
              ],
            )
          : Row(
              children: [
                IconButton(
                  onPressed: () {
                    widget.soundManager.playClick();
                    setState(() => _route = _AppRoute.home);
                  },
                  icon: const Icon(
                    Icons.home_rounded,
                    color: Color(0xFFFDE68A),
                  ),
                ),
                ...stats.map((s) => Expanded(child: s)),
                IconButton(
                  onPressed: () {
                    widget.soundManager.playClick();
                    _game.startLevel(_game.level);
                  },
                  icon: const Icon(
                    Icons.refresh_rounded,
                    color: Color(0xFFFDE68A),
                  ),
                ),
              ],
            ),
    );
  }

  Widget _buildEndOverlay(String Function(String) tr, {required bool won}) {
    return Container(
      color: Colors.black87,
      alignment: Alignment.center,
      padding: const EdgeInsets.all(24),
      child: Container(
        constraints: const BoxConstraints(maxWidth: 420),
        padding: const EdgeInsets.all(28),
        decoration: BoxDecoration(
          color: const Color(0xFF0C2D33),
          borderRadius: BorderRadius.circular(24),
          border: Border.all(color: const Color(0xFFF59E0B), width: 2),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              won ? Icons.emoji_events_rounded : Icons.hourglass_disabled_rounded,
              size: 64,
              color: const Color(0xFFFDE047),
            ),
            const SizedBox(height: 14),
            Text(
              won ? tr('levelComplete') : tr('gameOver'),
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 28,
                fontWeight: FontWeight.bold,
                color: Color(0xFFFDE68A),
              ),
            ),
            const SizedBox(height: 8),
            Text(
              won ? tr('congratulations') : tr('tryAgainMsg'),
              textAlign: TextAlign.center,
              style: const TextStyle(color: Colors.white70, fontSize: 16),
            ),
            const SizedBox(height: 16),
            Text(
              '${tr('score')}: ${_game.score}',
              style: const TextStyle(
                fontSize: 22,
                fontWeight: FontWeight.bold,
                color: Colors.white,
              ),
            ),
            const SizedBox(height: 24),
            _MenuActionButton(
              icon: won ? Icons.skip_next_rounded : Icons.replay_rounded,
              label: won ? tr('nextLevel') : tr('tryAgain'),
              primary: true,
              onTap: () {
                widget.soundManager.playClick();
                setState(() {
                  _showLevelComplete = false;
                  _showGameOver = false;
                });
                _game.startLevel(won ? _game.level + 1 : _game.level);
              },
            ),
            const SizedBox(height: 12),
            _MenuActionButton(
              icon: Icons.home_rounded,
              label: tr('home'),
              onTap: () {
                widget.soundManager.playClick();
                setState(() {
                  _showLevelComplete = false;
                  _showGameOver = false;
                  _route = _AppRoute.home;
                });
              },
            ),
          ],
        ),
      ),
    );
  }
}

class _StatChip extends StatelessWidget {
  final String label;
  final String value;

  const _StatChip({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 4),
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
      decoration: BoxDecoration(
        color: Colors.black26,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            label,
            style: const TextStyle(fontSize: 12, color: Colors.white70),
          ),
          const SizedBox(height: 2),
          Text(
            value,
            style: const TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.bold,
              color: Color(0xFFFDE68A),
            ),
          ),
        ],
      ),
    );
  }
}

class _MenuActionButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool primary;
  final VoidCallback onTap;

  const _MenuActionButton({
    required this.icon,
    required this.label,
    required this.onTap,
    this.primary = false,
  });

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: double.infinity,
      height: 56,
      child: ElevatedButton.icon(
        style: ElevatedButton.styleFrom(
          backgroundColor:
              primary ? const Color(0xFFF59E0B) : const Color(0xFF0E3942),
          foregroundColor:
              primary ? const Color(0xFF071E22) : const Color(0xFFFDE68A),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
            side: BorderSide(
              color: primary
                  ? const Color(0xFFFEF08A)
                  : const Color(0x66F59E0B),
              width: 1.5,
            ),
          ),
        ),
        onPressed: onTap,
        icon: Icon(icon, size: 26),
        label: Text(
          label,
          style: const TextStyle(fontSize: 19, fontWeight: FontWeight.bold),
        ),
      ),
    );
  }
}
