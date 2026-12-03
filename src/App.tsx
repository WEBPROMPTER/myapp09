import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Home,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { FlutterCodeModal } from './components/FlutterCodeModal';
import { GameCanvas } from './components/GameCanvas';
import { HomeScreen } from './components/HomeScreen';
import { LanguageScreen } from './components/LanguageScreen';
import { LevelJourney, RoyalStreakFooter } from './components/LevelJourney';
import { LevelTargetsPanel } from './components/LevelTargets';
import { ResolutionScreen } from './components/ResolutionScreen';
import { SettingsScreen } from './components/SettingsScreen';
import {
  HudSnapshot,
  Match3GameEngine,
  MOVES_PER_LEVEL,
  targetsProgressPercent,
} from './game/match3Engine';
import { GRAPHICS_PROFILES } from './managers/graphicsManager';
import {
  formatLocalizedNumber,
  isRtlLanguage,
  TRANSLATIONS,
} from './managers/languageManager';
import {
  computeResponsiveLayout,
  getResolutionPreset,
} from './managers/resolutionManager';
import {
  createDefaultSettings,
  GameSettingsState,
  loadSavedSettings,
  saveSettings,
} from './managers/settingsManager';
import { soundManager } from './managers/soundManager';

type ScreenRoute = 'home' | 'play' | 'settings' | 'resolution' | 'language';

export function App() {
  const [settings, setSettings] = useState<GameSettingsState>(() =>
    loadSavedSettings()
  );
  const [route, setRoute] = useState<ScreenRoute>('home');
  const [settingsOrigin, setSettingsOrigin] = useState<'home' | 'play'>('home');
  const [subScreenOrigin, setSubScreenOrigin] = useState<'home' | 'settings'>(
    'home'
  );
  const [paused, setPaused] = useState(false);
  const [showFlutterModal, setShowFlutterModal] = useState(false);
  const [milestoneLevel, setMilestoneLevel] = useState<number | null>(null);
  const milestoneSeenRef = useRef(0);

  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 1024,
  }));

  const [hud, setHud] = useState<HudSnapshot>({
    level: 1,
    score: 0,
    targetScore: 1500,
    movesLeft: MOVES_PER_LEVEL,
    combo: 0,
    streak: 0,
    praiseTier: 0,
    targets: [],
    phase: 'idle',
    reshuffleBanner: false,
  });

  const engineRef = useRef<Match3GameEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new Match3GameEngine((snap) => {
      setHud(snap);
    });
  }
  const engine = engineRef.current;

  // Initialize & synchronize offline sound/music/vibration + save settings
  useEffect(() => {
    soundManager.init({
      volume: settings.volume,
      sfxEnabled: settings.sfxEnabled,
      musicEnabled: settings.musicEnabled,
      vibrationEnabled: settings.vibration,
    });
  }, []);

  useEffect(() => {
    soundManager.updateSettings({
      volume: settings.volume,
      sfxEnabled: settings.sfxEnabled,
      musicEnabled: settings.musicEnabled,
      vibrationEnabled: settings.vibration,
    });
    saveSettings(settings);
    document.title = TRANSLATIONS[settings.language].gameTitle;
  }, [settings]);

  // Track bestScore & highestLevel automatically
  useEffect(() => {
    setSettings((prev) => {
      const nextBest = Math.max(prev.bestScore, hud.score);
      const nextHighest =
        hud.phase === 'levelComplete'
          ? Math.max(prev.highestLevel, hud.level + 1)
          : Math.max(prev.highestLevel, hud.level);

      if (nextBest !== prev.bestScore || nextHighest !== prev.highestLevel) {
        return {
          ...prev,
          bestScore: nextBest,
          highestLevel: nextHighest,
        };
      }
      return prev;
    });
  }, [hud.score, hud.level, hud.phase]);

  // Celebrate every 10 completed levels with a real milestone toast.
  useEffect(() => {
    if (
      hud.phase === 'levelComplete' &&
      hud.level > 0 &&
      hud.level % 10 === 0 &&
      milestoneSeenRef.current !== hud.level
    ) {
      milestoneSeenRef.current = hud.level;
      setMilestoneLevel(hud.level);
      const timer = window.setTimeout(() => setMilestoneLevel(null), 5200);
      return () => window.clearTimeout(timer);
    }
  }, [hud.phase, hud.level]);

  // Track viewport resize for zero-black-bar auto-fitting on 5:4 & 16:9 & Mobile
  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const updateSettings = useCallback((patch: Partial<GameSettingsState>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetDefaults = useCallback(() => {
    const fresh = createDefaultSettings();
    setSettings((prev) => ({
      ...fresh,
      bestScore: prev.bestScore,
      highestLevel: prev.highestLevel,
    }));
  }, []);

  const lang = settings.language;
  const tr = TRANSLATIONS[lang];
  const rtl = isRtlLanguage(lang);
  const gfx = GRAPHICS_PROFILES[settings.graphicsQuality];
  const activeRes = getResolutionPreset(settings.resolution);

  const layout = useMemo(
    () => computeResponsiveLayout(viewport.w, viewport.h, activeRes),
    [viewport.w, viewport.h, activeRes]
  );

  const progressPct = targetsProgressPercent(hud.targets);

  const earnedStars =
    hud.score >= hud.targetScore * 1.6
      ? 3
      : hud.score >= hud.targetScore * 1.25
        ? 2
        : 1;

  const praiseText =
    hud.praiseTier === 4
      ? tr.praiseLegendary
      : hud.praiseTier === 3
        ? tr.praiseAmazing
        : hud.praiseTier === 2
          ? tr.praiseExcellent
          : tr.praiseGood;

  const startPlayFromHome = () => {
    setPaused(false);
    setMilestoneLevel(null);
    engine.startLevel(settings.highestLevel);
    setRoute('play');
  };

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className={`relative w-screen h-screen overflow-hidden select-none font-lang-${lang}`}
      style={{
        background: gfx.enableGradients
          ? 'radial-gradient(circle at 50% 22%, #114b59 0%, #072229 55%, #041115 100%)'
          : '#072026',
      }}
    >
      {/* Subtle Pakistani Geometric Lattice Backdrop on Medium..Ultra HD */}
      {gfx.enableJaliPattern && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.09]"
          style={{
            backgroundImage: `radial-gradient(#fbbf24 1.2px, transparent 1.2px), radial-gradient(#34d399 1.2px, transparent 1.2px)`,
            backgroundSize: '36px 36px',
            backgroundPosition: '0 0, 18px 18px',
          }}
        />
      )}

      {/* Ambient Royal Aura on Ultra / Ultra HD */}
      {gfx.enableBloomGlow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[560px] h-[280px] rounded-full bg-amber-400/10 blur-3xl"
        />
      )}

      {/* ACTIVE ROUTE */}
      {route === 'home' && (
        <HomeScreen
          language={lang}
          graphicsQuality={settings.graphicsQuality}
          bestScore={settings.bestScore}
          highestLevel={settings.highestLevel}
          onPlay={startPlayFromHome}
          onOpenSettings={() => {
            setSettingsOrigin('home');
            setRoute('settings');
          }}
          onOpenResolution={() => {
            setSubScreenOrigin('home');
            setRoute('resolution');
          }}
          onOpenLanguage={() => {
            setSubScreenOrigin('home');
            setRoute('language');
          }}
        />
      )}

      {route === 'settings' && (
        <SettingsScreen
          settings={settings}
          onUpdate={updateSettings}
          onResetDefaults={handleResetDefaults}
          onBack={() => setRoute(settingsOrigin)}
          onOpenFlutterCode={() => setShowFlutterModal(true)}
          onOpenResolution={() => {
            setSubScreenOrigin('settings');
            setRoute('resolution');
          }}
          onOpenLanguage={() => {
            setSubScreenOrigin('settings');
            setRoute('language');
          }}
        />
      )}

      {route === 'resolution' && (
        <ResolutionScreen
          language={lang}
          selectedResolution={settings.resolution}
          onSelectResolution={(id) => updateSettings({ resolution: id })}
          onBack={() => setRoute(subScreenOrigin)}
        />
      )}

      {route === 'language' && (
        <LanguageScreen
          language={lang}
          onSelectLanguage={(code) => updateSettings({ language: code })}
          onBack={() => setRoute(subScreenOrigin)}
        />
      )}

      {route === 'play' && (
        <div
          className={`relative z-10 w-full h-full flex ${
            layout.isLandscapeLayout
              ? 'items-center justify-center p-2 sm:p-4'
              : 'items-start justify-center px-1 pt-2 pb-1'
          }`}
        >
          {layout.isLandscapeLayout ? (
            /* LANDSCAPE / 5:4 SQUARE (1280x1024 Default) & 16:9 WIDESCREEN LAYOUT */
            <div className="flex items-center justify-center gap-5 max-w-full max-h-full">
              {/* Side HUD Control Panel */}
              <div
                style={{ width: layout.hudWidth }}
                className={`rounded-3xl border border-amber-400/35 bg-[#061e24]/92 p-4 sm:p-5 flex flex-col gap-3.5 shrink-0 ${
                  gfx.enableDropShadows ? 'shadow-2xl' : ''
                }`}
              >
                {/* Title & Quick Audio/Pause Controls */}
                <div className="flex items-center justify-between gap-2 border-b border-amber-400/20 pb-3">
                  <h2 className="text-lg font-black text-amber-200 truncate">
                    {tr.gameTitle}
                  </h2>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        updateSettings({ musicEnabled: !settings.musicEnabled });
                      }}
                      aria-label={tr.backgroundMusic}
                      className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-amber-200 cursor-pointer"
                    >
                      {settings.musicEnabled && settings.volume > 0 ? (
                        <Volume2 className="w-4 h-4" />
                      ) : (
                        <VolumeX className="w-4 h-4 text-rose-300" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        setPaused(true);
                      }}
                      aria-label={tr.pause}
                      className="p-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#05181d] cursor-pointer"
                    >
                      <Pause className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                </div>

                {/* Level & Moves Cards */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl bg-[#0b2d35] border border-amber-400/25 p-3 text-center">
                    <div className="text-xs text-amber-100/70 font-semibold">
                      {tr.level}
                    </div>
                    <div className="text-2xl font-black text-amber-300">
                      {formatLocalizedNumber(hud.level, lang)}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#0b2d35] border border-emerald-400/25 p-3 text-center">
                    <div className="text-xs text-emerald-100/75 font-semibold">
                      {tr.moves}
                    </div>
                    <div
                      className={`text-2xl font-black ${
                        hud.movesLeft <= 5
                          ? 'text-rose-400 animate-pulse'
                          : 'text-emerald-300'
                      }`}
                    >
                      {formatLocalizedNumber(hud.movesLeft, lang)}
                    </div>
                  </div>
                </div>

                {/* Score */}
                <div className="rounded-2xl bg-[#0b2d35] border border-amber-400/25 p-3.5">
                  <div className="text-xs font-bold text-amber-100/80">{tr.score}</div>
                  <div className="text-2xl font-black text-amber-50 tabular-nums">
                    {formatLocalizedNumber(hud.score, lang)}
                  </div>
                </div>

                {/* Level Target: crush these treasures */}
                <LevelTargetsPanel
                  targets={hud.targets}
                  language={lang}
                  graphicsQuality={settings.graphicsQuality}
                  variant="side"
                />

                {/* Live Combo Callout */}
                {hud.combo > 1 && (
                  <div className="rounded-xl bg-amber-400/20 border border-amber-300/50 py-1.5 px-3 text-center text-amber-200 font-black text-sm flex items-center justify-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>
                      {tr.combo} ×{formatLocalizedNumber(hud.combo, lang)}
                    </span>
                  </div>
                )}

                {/* Controls Hint */}
                <p className="text-[11px] leading-snug text-amber-100/60 text-center px-1">
                  {tr.controlsHint}
                </p>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      engine.startLevel(hud.level);
                    }}
                    className="py-2.5 px-3 rounded-xl bg-[#0e3942] hover:bg-[#144c58] border border-amber-400/30 text-amber-100 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    <span className="truncate">{tr.restart}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      setSettingsOrigin('play');
                      setRoute('settings');
                    }}
                    className="py-2.5 px-3 rounded-xl bg-[#0e3942] hover:bg-[#144c58] border border-amber-400/30 text-amber-100 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Settings className="w-4 h-4 shrink-0" />
                    <span className="truncate">{tr.settings}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setRoute('home');
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 text-amber-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Home className="w-4 h-4 shrink-0" />
                  <span>{tr.home}</span>
                </button>
              </div>

              {/* 8x8 Interactive Jewel Board */}
              <div className="relative flex items-center justify-center">
                <GameCanvas
                  engine={engine}
                  displaySize={layout.boardDisplaySize}
                  graphicsQuality={settings.graphicsQuality}
                  resolutionId={settings.resolution}
                  crushEffectEnabled={settings.crushEffectEnabled}
                  language={lang}
                  paused={
                    paused ||
                    hud.phase === 'levelComplete' ||
                    hud.phase === 'gameOver'
                  }
                />
                {hud.reshuffleBanner && (
                  <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 py-3 px-4 rounded-2xl bg-black/85 border border-amber-400 text-amber-200 font-bold text-center text-sm">
                    {tr.reshuffling}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* COMPACT / PORTRAIT MOBILE LAYOUT — top journey, large board, bottom streak */
            <div className="flex h-full flex-col items-center justify-start gap-2 w-full max-w-lg">
              <div style={{ width: layout.boardDisplaySize }}>
                <LevelJourney
                  language={lang}
                  currentLevel={hud.level}
                  graphicsQuality={settings.graphicsQuality}
                  compact
                />
              </div>

              <div
                style={{ width: layout.boardDisplaySize }}
                className="rounded-2xl border border-amber-400/35 bg-[#061e24]/92 px-3 py-2 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        setRoute('home');
                      }}
                      aria-label={tr.home}
                      className="p-2 rounded-xl bg-white/10 text-amber-200 cursor-pointer"
                    >
                      <Home className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playClick();
                        setSettingsOrigin('play');
                        setRoute('settings');
                      }}
                      aria-label={tr.settings}
                      className="p-2 rounded-xl bg-white/10 text-amber-200 cursor-pointer"
                    >
                      <Settings className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3 text-center">
                    <div>
                      <div className="text-[10px] text-amber-100/70">
                        {tr.level}
                      </div>
                      <div className="text-sm font-black text-amber-300">
                        {formatLocalizedNumber(hud.level, lang)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-amber-100/70">
                        {tr.score}
                      </div>
                      <div className="text-sm font-black text-white tabular-nums">
                        {formatLocalizedNumber(hud.score, lang)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-emerald-200/80">
                        {tr.moves}
                      </div>
                      <div className="text-sm font-black text-emerald-300">
                        {formatLocalizedNumber(hud.movesLeft, lang)}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      setPaused(true);
                    }}
                    aria-label={tr.pause}
                    className="p-2 rounded-xl bg-amber-400 text-[#05181d] cursor-pointer"
                  >
                    <Pause className="w-4 h-4 fill-current" />
                  </button>
                </div>

                <div className="w-full h-2 rounded-full bg-black/45 overflow-hidden">
                  <div
                    style={{ width: `${progressPct}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-yellow-300 transition-all duration-200"
                  />
                </div>
              </div>

              {/* Level Target: crush these treasures (fills the space above the board) */}
              <LevelTargetsPanel
                targets={hud.targets}
                language={lang}
                graphicsQuality={settings.graphicsQuality}
                variant="mobile"
              />

              <div className="relative flex items-center justify-center">
                <GameCanvas
                  engine={engine}
                  displaySize={layout.boardDisplaySize}
                  graphicsQuality={settings.graphicsQuality}
                  resolutionId={settings.resolution}
                  crushEffectEnabled={settings.crushEffectEnabled}
                  language={lang}
                  paused={
                    paused ||
                    hud.phase === 'levelComplete' ||
                    hud.phase === 'gameOver'
                  }
                />
                {hud.reshuffleBanner && (
                  <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 py-2.5 px-3 rounded-xl bg-black/85 border border-amber-400 text-amber-200 font-bold text-center text-xs">
                    {tr.reshuffling}
                  </div>
                )}
              </div>

              <div
                className="mt-auto flex flex-col justify-end max-h-[150px] flex-1"
                style={{ width: layout.boardDisplaySize }}
              >
                <RoyalStreakFooter
                  language={lang}
                  graphicsQuality={settings.graphicsQuality}
                  streak={hud.streak}
                  fill
                />
              </div>
            </div>
          )}

          {/* GOOD / EXCELLENT / AMAZING encouragement for 3+ consecutive crushes */}
          {hud.praiseTier > 0 &&
            hud.phase !== 'levelComplete' &&
            hud.phase !== 'gameOver' && (
              <div
                key={`${hud.level}-${hud.streak}-${hud.combo}-${hud.praiseTier}`}
                className={`pointer-events-none fixed left-1/2 top-[43%] z-30 -translate-x-1/2 text-center ${
                  gfx.enableGradients ? 'praise-pop' : ''
                }`}
              >
                <div className="text-3xl sm:text-5xl font-black tracking-wide text-amber-200 [text-shadow:0_3px_0_#92400e,0_0_22px_rgba(251,191,36,0.9)]">
                  {praiseText}
                </div>
                <div className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-emerald-300/60 bg-[#052a28]/90 px-4 py-1 text-sm font-black text-emerald-100">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>
                    {tr.streakLabel} ×{formatLocalizedNumber(Math.max(hud.streak, hud.combo), lang)}
                  </span>
                </div>
              </div>
            )}

          {/* PAUSE MODAL */}
          {paused && (
            <div className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="w-full max-w-sm rounded-3xl border-2 border-amber-400/60 bg-[#08242b] p-6 text-center space-y-3.5 shadow-2xl">
                <h3 className="text-2xl font-black text-amber-200">
                  {tr.pausedTitle}
                </h3>

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setPaused(false);
                  }}
                  className="w-full py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-[#05181d] font-black text-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>{tr.resume}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setPaused(false);
                    setSettingsOrigin('play');
                    setRoute('settings');
                  }}
                  className="w-full py-3 rounded-2xl bg-[#0e3942] hover:bg-[#144c58] border border-amber-400/35 text-amber-100 font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Settings className="w-5 h-5" />
                  <span>{tr.settings}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setPaused(false);
                    engine.startLevel(hud.level);
                  }}
                  className="w-full py-3 rounded-2xl bg-[#0e3942] hover:bg-[#144c58] border border-amber-400/35 text-amber-100 font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>{tr.restart}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setPaused(false);
                    setRoute('home');
                  }}
                  className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-amber-100 font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Home className="w-5 h-5" />
                  <span>{tr.home}</span>
                </button>
              </div>
            </div>
          )}

          {/* LEVEL COMPLETE / GAME OVER MODAL */}
          {(hud.phase === 'levelComplete' || hud.phase === 'gameOver') && (
            <div className="fixed inset-0 z-40 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="w-full max-w-md rounded-3xl border-2 border-amber-400 bg-[#08242b] p-7 text-center space-y-4 shadow-2xl">
                {hud.phase === 'levelComplete' ? (
                  <>
                    <div className="flex items-center justify-center gap-2">
                      {[1, 2, 3].map((idx) => (
                        <Star
                          key={idx}
                          className={`w-11 h-11 ${
                            idx <= earnedStars
                              ? 'text-amber-300 fill-amber-300 drop-shadow-[0_0_12px_rgba(251,191,36,0.75)]'
                              : 'text-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                    <h3 className="text-3xl font-black text-amber-200">
                      {tr.levelComplete}
                    </h3>
                    <p className="text-sm text-emerald-200/90">
                      {tr.congratulations}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-full bg-rose-500/20 border border-rose-400/40 mx-auto flex items-center justify-center">
                      <Trophy className="w-8 h-8 text-rose-300" />
                    </div>
                    <h3 className="text-3xl font-black text-rose-200">
                      {tr.gameOver}
                    </h3>
                    <p className="text-sm text-amber-100/80">
                      {tr.tryAgainMsg}
                    </p>
                  </>
                )}

                <div className="rounded-2xl bg-[#05181d] border border-amber-400/25 p-4 space-y-1">
                  <div className="text-xs text-amber-100/70 font-semibold">
                    {tr.score}
                  </div>
                  <div className="text-3xl font-black text-amber-300">
                    {formatLocalizedNumber(hud.score, lang)}
                  </div>
                </div>

                <p className="text-xs font-bold text-emerald-200/90">
                  {hud.phase === 'levelComplete'
                    ? tr.targetsAllDone
                    : tr.targetsIncomplete}
                </p>
                <LevelTargetsPanel
                  targets={hud.targets}
                  language={lang}
                  graphicsQuality={settings.graphicsQuality}
                  variant="modal"
                />

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    engine.startLevel(
                      hud.phase === 'levelComplete'
                        ? hud.level + 1
                        : hud.level
                    );
                  }}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-[#05181d] font-black text-xl cursor-pointer shadow-lg"
                >
                  {hud.phase === 'levelComplete' ? tr.nextLevel : tr.tryAgain}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    setRoute('home');
                  }}
                  className="w-full py-3 rounded-2xl bg-[#0e3942] hover:bg-[#144c58] border border-amber-400/35 text-amber-100 font-bold cursor-pointer"
                >
                  {tr.home}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Every 10 completed levels: milestone toast */}
      {milestoneLevel !== null && (
        <div
          className={`fixed left-1/2 top-4 z-[60] w-[calc(100%-24px)] max-w-md -translate-x-1/2 rounded-2xl border-2 border-amber-300 bg-[#07342f]/97 px-5 py-3 text-center shadow-2xl ${
            gfx.enableDropShadows ? 'milestone-shine' : ''
          }`}
          role="status"
        >
          <div className="flex items-center justify-center gap-2 text-lg font-black text-amber-200">
            <Trophy className="w-6 h-6 text-amber-300" />
            <span>{tr.milestoneToast}</span>
          </div>
          <p className="mt-1 text-xs sm:text-sm font-semibold text-emerald-100">
            {tr.milestoneLevels.replace(
              '{level}',
              formatLocalizedNumber(milestoneLevel, lang)
            )}
          </p>
        </div>
      )}

      {/* EASY VS CODE HTML5 + JAVASCRIPT SOURCE & APK / WINDOWS EXPORTER */}
      {showFlutterModal && (
        <FlutterCodeModal
          language={lang}
          onClose={() => setShowFlutterModal(false)}
        />
      )}
    </div>
  );
}

export default App;
