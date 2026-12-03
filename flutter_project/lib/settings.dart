import 'package:flutter/material.dart';
import 'graphics_manager.dart';
import 'language_manager.dart';
import 'resolution_manager.dart';
import 'sound_manager.dart';

/// Full Settings Control Panel Screen (All options persisted via SharedPreferences).
class SettingsScreen extends StatelessWidget {
  final LanguageManager languageManager;
  final ResolutionManager resolutionManager;
  final SoundManager soundManager;
  final GraphicsManager graphicsManager;
  final VoidCallback onBack;
  final VoidCallback onOpenResolution;
  final VoidCallback onOpenLanguage;

  const SettingsScreen({
    super.key,
    required this.languageManager,
    required this.resolutionManager,
    required this.soundManager,
    required this.graphicsManager,
    required this.onBack,
    required this.onOpenResolution,
    required this.onOpenLanguage,
  });

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: Listenable.merge([
        languageManager,
        resolutionManager,
        soundManager,
        graphicsManager,
      ]),
      builder: (context, _) {
        final tr = languageManager.tr;
        return Directionality(
          textDirection: languageManager.textDirection,
          child: Scaffold(
            backgroundColor: const Color(0xFF071E22),
            body: SafeArea(
              child: Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 760),
                  child: Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      children: [
                        // Header Bar
                        Row(
                          children: [
                            _GoldIconButton(
                              icon: Icons.arrow_back_rounded,
                              label: tr('back'),
                              onTap: () {
                                soundManager.playClick();
                                onBack();
                              },
                            ),
                            const SizedBox(width: 16),
                            Expanded(
                              child: Text(
                                tr('settings'),
                                style: const TextStyle(
                                  fontSize: 28,
                                  fontWeight: FontWeight.bold,
                                  color: Color(0xFFFDE68A),
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 16),

                        // Scrollable Settings List
                        Expanded(
                          child: ListView(
                            children: [
                              // A) VIBRATION (Disabled on PC automatically)
                              _SettingsCard(
                                title: tr('vibration'),
                                trailing: soundManager.isVibrationSupported
                                    ? _TogglePill(
                                        value: soundManager.vibrationEnabled,
                                        onLabel: tr('on'),
                                        offLabel: tr('off'),
                                        onChanged: (v) =>
                                            soundManager.setVibrationEnabled(v),
                                      )
                                    : Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 14,
                                          vertical: 8,
                                        ),
                                        decoration: BoxDecoration(
                                          color: Colors.white10,
                                          borderRadius:
                                              BorderRadius.circular(20),
                                        ),
                                        child: Text(
                                          tr('disabledOnPc'),
                                          style: const TextStyle(
                                            color: Colors.white54,
                                            fontWeight: FontWeight.w600,
                                          ),
                                        ),
                                      ),
                              ),

                              // B) MASTER VOLUME SLIDER (0 to 100)
                              _SettingsCard(
                                title: '${tr('volume')}: ${soundManager.volume}',
                                subtitleWidget: SliderTheme(
                                  data: SliderTheme.of(context).copyWith(
                                    activeTrackColor: const Color(0xFFF59E0B),
                                    inactiveTrackColor: Colors.white24,
                                    thumbColor: const Color(0xFFFDE68A),
                                  ),
                                  child: Slider(
                                    min: 0,
                                    max: 100,
                                    divisions: 100,
                                    value: soundManager.volume.toDouble(),
                                    onChanged: (val) =>
                                        soundManager.setVolume(val.round()),
                                  ),
                                ),
                              ),

                              // C) SOUND EFFECTS (SFX) ON / OFF
                              _SettingsCard(
                                title: tr('soundEffects'),
                                trailing: _TogglePill(
                                  value: soundManager.sfxEnabled,
                                  onLabel: tr('on'),
                                  offLabel: tr('off'),
                                  onChanged: (v) =>
                                      soundManager.setSfxEnabled(v),
                                ),
                              ),

                              // D) BACKGROUND MUSIC ON / OFF (Continuous Loop)
                              _SettingsCard(
                                title: tr('backgroundMusic'),
                                trailing: _TogglePill(
                                  value: soundManager.musicEnabled,
                                  onLabel: tr('on'),
                                  offLabel: tr('off'),
                                  onChanged: (v) =>
                                      soundManager.setMusicEnabled(v),
                                ),
                              ),

                              // E) CRUSH / BLAST EFFECT ON / OFF
                              _SettingsCard(
                                title: tr('crushEffect'),
                                trailing: _TogglePill(
                                  value: soundManager.crushEffectEnabled,
                                  onLabel: tr('on'),
                                  offLabel: tr('off'),
                                  onChanged: (v) {
                                    soundManager.playClick();
                                    soundManager.setCrushEffectEnabled(v);
                                  },
                                ),
                              ),

                              // F) GRAPHICS QUALITY (Very Low -> Ultra HD)
                              _SettingsCard(
                                title: tr('graphicsQuality'),
                                subtitleWidget: Padding(
                                  padding: const EdgeInsets.only(top: 10),
                                  child: Wrap(
                                    spacing: 8,
                                    runSpacing: 8,
                                    children: GraphicsQuality.values.map((q) {
                                      final selected =
                                          graphicsManager.quality == q;
                                      return ChoiceChip(
                                        label: Text(
                                          tr(graphicsManager.labelKeyFor(q)),
                                          style: TextStyle(
                                            color: selected
                                                ? const Color(0xFF071E22)
                                                : Colors.white,
                                            fontWeight: FontWeight.bold,
                                          ),
                                        ),
                                        selected: selected,
                                        selectedColor: const Color(0xFFF59E0B),
                                        backgroundColor:
                                            const Color(0xFF0F353C),
                                        onSelected: (_) {
                                          soundManager.playClick();
                                          graphicsManager.setQuality(q);
                                        },
                                      );
                                    }).toList(),
                                  ),
                                ),
                              ),

                              // RESOLUTION SELECTION NAVIGATION
                              _SettingsCard(
                                title: tr('resolution'),
                                trailing: ElevatedButton.icon(
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: const Color(0xFF0F4C5C),
                                    foregroundColor: const Color(0xFFFDE68A),
                                  ),
                                  onPressed: () {
                                    soundManager.playClick();
                                    onOpenResolution();
                                  },
                                  icon: const Icon(Icons.aspect_ratio_rounded),
                                  label: Text(
                                    tr(resolutionManager.current.labelKey),
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                ),
                              ),

                              // LANGUAGE SELECTION NAVIGATION
                              _SettingsCard(
                                title: tr('language'),
                                trailing: ElevatedButton.icon(
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: const Color(0xFF0F4C5C),
                                    foregroundColor: const Color(0xFFFDE68A),
                                  ),
                                  onPressed: () {
                                    soundManager.playClick();
                                    onOpenLanguage();
                                  },
                                  icon: const Icon(Icons.language_rounded),
                                  label: Text(_activeLangLabel(languageManager)),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        );
      },
    );
  }

  String _activeLangLabel(LanguageManager lm) {
    switch (lm.currentLanguage) {
      case GameLanguage.english:
        return lm.tr('lang_en');
      case GameLanguage.urdu:
        return lm.tr('lang_ur');
      case GameLanguage.chinese:
        return lm.tr('lang_zh');
      case GameLanguage.arabic:
        return lm.tr('lang_ar');
      case GameLanguage.hindi:
        return lm.tr('lang_hi');
    }
  }
}

/// Dedicated Resolution Selection Screen (8 presets, 1280x1024 5:4 Default).
class ResolutionSelectionScreen extends StatelessWidget {
  final LanguageManager languageManager;
  final ResolutionManager resolutionManager;
  final SoundManager soundManager;
  final VoidCallback onBack;

  const ResolutionSelectionScreen({
    super.key,
    required this.languageManager,
    required this.resolutionManager,
    required this.soundManager,
    required this.onBack,
  });

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: Listenable.merge([languageManager, resolutionManager]),
      builder: (context, _) {
        final tr = languageManager.tr;
        return Directionality(
          textDirection: languageManager.textDirection,
          child: Scaffold(
            backgroundColor: const Color(0xFF071E22),
            body: SafeArea(
              child: Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 720),
                  child: Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      children: [
                        Row(
                          children: [
                            _GoldIconButton(
                              icon: Icons.arrow_back_rounded,
                              label: tr('back'),
                              onTap: () {
                                soundManager.playClick();
                                onBack();
                              },
                            ),
                            const SizedBox(width: 16),
                            Expanded(
                              child: Text(
                                tr('resolution'),
                                style: const TextStyle(
                                  fontSize: 26,
                                  fontWeight: FontWeight.bold,
                                  color: Color(0xFFFDE68A),
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 16),
                        Expanded(
                          child: ListView.separated(
                            itemCount:
                                ResolutionManager.supportedResolutions.length,
                            separatorBuilder: (_, __) =>
                                const SizedBox(height: 10),
                            itemBuilder: (context, index) {
                              final res =
                                  ResolutionManager.supportedResolutions[index];
                              final active =
                                  resolutionManager.current.id == res.id;
                              return ListTile(
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(14),
                                  side: BorderSide(
                                    color: active
                                        ? const Color(0xFFF59E0B)
                                        : Colors.white24,
                                    width: active ? 2.2 : 1,
                                  ),
                                ),
                                tileColor: active
                                    ? const Color(0xFF134E4A)
                                    : const Color(0xFF0C2D33),
                                leading: Icon(
                                  active
                                      ? Icons.check_circle_rounded
                                      : Icons.desktop_windows_rounded,
                                  color: active
                                      ? const Color(0xFFFDE68A)
                                      : Colors.white60,
                                ),
                                title: Text(
                                  tr(res.labelKey),
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontWeight: active
                                        ? FontWeight.bold
                                        : FontWeight.normal,
                                  ),
                                ),
                                onTap: () {
                                  soundManager.playClick();
                                  resolutionManager.setResolution(res);
                                },
                              );
                            },
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}

/// Dedicated Language Selection Screen (Strict single-language switching).
class LanguageSelectionScreen extends StatelessWidget {
  final LanguageManager languageManager;
  final SoundManager soundManager;
  final VoidCallback onBack;

  const LanguageSelectionScreen({
    super.key,
    required this.languageManager,
    required this.soundManager,
    required this.onBack,
  });

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: languageManager,
      builder: (context, _) {
        final tr = languageManager.tr;
        final items = [
          (GameLanguage.english, tr('lang_en')),
          (GameLanguage.urdu, tr('lang_ur')),
          (GameLanguage.chinese, tr('lang_zh')),
          (GameLanguage.arabic, tr('lang_ar')),
          (GameLanguage.hindi, tr('lang_hi')),
        ];
        return Directionality(
          textDirection: languageManager.textDirection,
          child: Scaffold(
            backgroundColor: const Color(0xFF071E22),
            body: SafeArea(
              child: Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 640),
                  child: Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      children: [
                        Row(
                          children: [
                            _GoldIconButton(
                              icon: Icons.arrow_back_rounded,
                              label: tr('back'),
                              onTap: () {
                                soundManager.playClick();
                                onBack();
                              },
                            ),
                            const SizedBox(width: 16),
                            Expanded(
                              child: Text(
                                tr('language'),
                                style: const TextStyle(
                                  fontSize: 26,
                                  fontWeight: FontWeight.bold,
                                  color: Color(0xFFFDE68A),
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 20),
                        Expanded(
                          child: ListView.separated(
                            itemCount: items.length,
                            separatorBuilder: (_, __) =>
                                const SizedBox(height: 12),
                            itemBuilder: (context, index) {
                              final (lang, label) = items[index];
                              final active =
                                  languageManager.currentLanguage == lang;
                              return ListTile(
                                contentPadding: const EdgeInsets.symmetric(
                                  horizontal: 20,
                                  vertical: 8,
                                ),
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(14),
                                  side: BorderSide(
                                    color: active
                                        ? const Color(0xFFF59E0B)
                                        : Colors.white24,
                                    width: active ? 2.2 : 1,
                                  ),
                                ),
                                tileColor: active
                                    ? const Color(0xFF134E4A)
                                    : const Color(0xFF0C2D33),
                                leading: Icon(
                                  active
                                      ? Icons.radio_button_checked_rounded
                                      : Icons.language_rounded,
                                  color: active
                                      ? const Color(0xFFFDE68A)
                                      : Colors.white70,
                                ),
                                title: Text(
                                  label,
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 20,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                                onTap: () {
                                  soundManager.playClick();
                                  languageManager.setLanguage(lang);
                                },
                              );
                            },
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}

class _SettingsCard extends StatelessWidget {
  final String title;
  final Widget? trailing;
  final Widget? subtitleWidget;

  const _SettingsCard({
    required this.title,
    this.trailing,
    this.subtitleWidget,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
      decoration: BoxDecoration(
        color: const Color(0xFF0C2D33),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: const Color(0x44F59E0B)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  title,
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w600,
                    color: Colors.white,
                  ),
                ),
              ),
              if (trailing != null) trailing!,
            ],
          ),
          if (subtitleWidget != null) subtitleWidget!,
        ],
      ),
    );
  }
}

class _TogglePill extends StatelessWidget {
  final bool value;
  final String onLabel;
  final String offLabel;
  final ValueChanged<bool> onChanged;

  const _TogglePill({
    required this.value,
    required this.onLabel,
    required this.offLabel,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(24),
      onTap: () => onChanged(!value),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 160),
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 8),
        decoration: BoxDecoration(
          color: value ? const Color(0xFF10B981) : const Color(0xFF334155),
          borderRadius: BorderRadius.circular(24),
          border: Border.all(
            color: value ? const Color(0xFFA7F3D0) : Colors.white24,
          ),
        ),
        child: Text(
          value ? onLabel : offLabel,
          style: const TextStyle(
            color: Colors.white,
            fontWeight: FontWeight.bold,
          ),
        ),
      ),
    );
  }
}

class _GoldIconButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;

  const _GoldIconButton({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return ElevatedButton.icon(
      style: ElevatedButton.styleFrom(
        backgroundColor: const Color(0xFFF59E0B),
        foregroundColor: const Color(0xFF071E22),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
      onPressed: onTap,
      icon: Icon(icon),
      label: Text(label, style: const TextStyle(fontWeight: FontWeight.bold)),
    );
  }
}
