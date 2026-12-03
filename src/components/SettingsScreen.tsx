import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Code2,
  Globe,
  Monitor,
  Music,
  RotateCcw,
  Smartphone,
  Sparkles,
  Tv,
  Volume2,
  Zap,
} from 'lucide-react';
import {
  GRAPHICS_ORDER,
  GRAPHICS_PROFILES,
  GraphicsQualityId,
} from '../managers/graphicsManager';
import {
  formatLocalizedNumber,
  isRtlLanguage,
  LanguageCode,
  TRANSLATIONS,
} from '../managers/languageManager';
import { getResolutionPreset } from '../managers/resolutionManager';
import { GameSettingsState } from '../managers/settingsManager';
import { soundManager } from '../managers/soundManager';
import { ItemBadge } from './ItemBadge';

interface SettingsScreenProps {
  settings: GameSettingsState;
  onUpdate: (patch: Partial<GameSettingsState>) => void;
  onResetDefaults: () => void;
  onBack: () => void;
  onOpenResolution: () => void;
  onOpenLanguage: () => void;
  onOpenFlutterCode: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onUpdate,
  onResetDefaults,
  onBack,
  onOpenResolution,
  onOpenLanguage,
  onOpenFlutterCode,
}) => {
  const lang = settings.language;
  const tr = TRANSLATIONS[lang];
  const rtl = isRtlLanguage(lang);
  const vibrationSupported = soundManager.isVibrationSupportedOnDevice();
  const activeRes = getResolutionPreset(settings.resolution);

  const activeLanguageLabel: Record<LanguageCode, string> = {
    en: tr.lang_en,
    ur: tr.lang_ur,
    zh: tr.lang_zh,
    ar: tr.lang_ar,
    hi: tr.lang_hi,
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-3xl max-h-[94vh] flex flex-col rounded-3xl border border-amber-400/35 bg-[#072127]/95 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-amber-400/20 bg-[#05181d]">
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onBack();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#05181d] font-bold text-sm sm:text-base cursor-pointer shrink-0"
          >
            {rtl ? (
              <ArrowRight className="w-5 h-5" />
            ) : (
              <ArrowLeft className="w-5 h-5" />
            )}
            <span>{tr.back}</span>
          </button>

          <h2 className="text-xl sm:text-2xl font-extrabold text-amber-200 truncate">
            {tr.settings}
          </h2>

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onResetDefaults();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-amber-100/80 text-xs sm:text-sm font-semibold cursor-pointer shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden sm:inline">{tr.resetDefaults}</span>
          </button>
        </div>

        {/* Scrollable Full Control Panel */}
        <div className="flex-1 overflow-y-auto jewel-scroll p-4 sm:p-6 space-y-3.5">
          {/* A) VIBRATION (Automatically disabled on PC) */}
          <div className="rounded-2xl bg-[#0b2d35] border border-amber-400/20 p-4 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <Smartphone className="w-6 h-6 text-amber-300 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-base sm:text-lg font-bold text-amber-50">
                  {tr.vibration}
                </div>
                <div className="text-xs sm:text-sm text-amber-100/65">
                  {tr.vibrationDesc}
                </div>
              </div>
            </div>

            {vibrationSupported ? (
              <ToggleSwitch
                checked={settings.vibration}
                onLabel={tr.on}
                offLabel={tr.off}
                onChange={(val) => {
                  soundManager.playClick();
                  onUpdate({ vibration: val });
                }}
              />
            ) : (
              <span className="px-3.5 py-1.5 rounded-full bg-slate-800/90 border border-slate-600/50 text-slate-300 text-xs sm:text-sm font-semibold shrink-0">
                {tr.disabledOnPc}
              </span>
            )}
          </div>

          {/* B) MASTER VOLUME SLIDER (0 - 100) */}
          <div className="rounded-2xl bg-[#0b2d35] border border-amber-400/20 p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <Volume2 className="w-6 h-6 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <div className="text-base sm:text-lg font-bold text-amber-50">
                    {tr.volume}
                  </div>
                  <div className="text-xs sm:text-sm text-amber-100/65">
                    {tr.volumeDesc}
                  </div>
                </div>
              </div>
              <span className="px-3.5 py-1 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-200 font-black text-base sm:text-lg shrink-0">
                {formatLocalizedNumber(settings.volume, lang)}
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={settings.volume}
              onChange={(e) => onUpdate({ volume: Number(e.target.value) })}
              style={{
                background: `linear-gradient(to ${rtl ? 'left' : 'right'}, #f59e0b ${settings.volume}%, rgba(255,255,255,0.18) ${settings.volume}%)`,
              }}
              className="w-full jewel-slider cursor-pointer"
            />
          </div>

          {/* C) SOUND EFFECTS (SFX) ON / OFF */}
          <div className="rounded-2xl bg-[#0b2d35] border border-amber-400/20 p-4 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <Zap className="w-6 h-6 text-emerald-300 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-base sm:text-lg font-bold text-amber-50">
                  {tr.soundEffects}
                </div>
                <div className="text-xs sm:text-sm text-amber-100/65">
                  {tr.soundEffectsDesc}
                </div>
              </div>
            </div>

            <ToggleSwitch
              checked={settings.sfxEnabled}
              onLabel={tr.on}
              offLabel={tr.off}
              onChange={(val) => {
                onUpdate({ sfxEnabled: val });
                if (val) setTimeout(() => soundManager.playClick(), 30);
              }}
            />
          </div>

          {/* D) BACKGROUND MUSIC ON / OFF (Continuous Loop) */}
          <div className="rounded-2xl bg-[#0b2d35] border border-amber-400/20 p-4 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <Music className="w-6 h-6 text-sky-300 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-base sm:text-lg font-bold text-amber-50">
                  {tr.backgroundMusic}
                </div>
                <div className="text-xs sm:text-sm text-amber-100/65">
                  {tr.backgroundMusicDesc}
                </div>
              </div>
            </div>

            <ToggleSwitch
              checked={settings.musicEnabled}
              onLabel={tr.on}
              offLabel={tr.off}
              onChange={(val) => {
                soundManager.playClick();
                onUpdate({ musicEnabled: val });
              }}
            />
          </div>

          {/* E) CRUSH EFFECT / BLAST EFFECT ON / OFF */}
          <div className="rounded-2xl bg-[#0b2d35] border border-amber-400/20 p-4 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <Sparkles className="w-6 h-6 text-pink-300 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-base sm:text-lg font-bold text-amber-50">
                  {tr.crushEffect}
                </div>
                <div className="text-xs sm:text-sm text-amber-100/65">
                  {tr.crushEffectDesc}
                </div>
              </div>
            </div>

            <ToggleSwitch
              checked={settings.crushEffectEnabled}
              onLabel={tr.on}
              offLabel={tr.off}
              onChange={(val) => {
                soundManager.playClick();
                onUpdate({ crushEffectEnabled: val });
              }}
            />
          </div>

          {/* F) GRAPHICS QUALITY (Very Low -> Ultra HD with Live Jewel Preview) */}
          <div className="rounded-2xl bg-[#0b2d35] border border-amber-400/20 p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <Tv className="w-6 h-6 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <div className="text-base sm:text-lg font-bold text-amber-50">
                    {tr.graphicsQuality}
                  </div>
                  <div className="text-xs sm:text-sm text-amber-100/65">
                    {tr.graphicsQualityDesc}
                  </div>
                </div>
              </div>

              {/* Live Jewel Quality Preview */}
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#06181c] border border-amber-400/20 shrink-0">
                <ItemBadge
                  item="mango"
                  size={32}
                  quality={settings.graphicsQuality}
                />
                <ItemBadge
                  item="diamond"
                  size={32}
                  quality={settings.graphicsQuality}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {GRAPHICS_ORDER.map((qId: GraphicsQualityId) => {
                const profile = GRAPHICS_PROFILES[qId];
                const isSelected = settings.graphicsQuality === qId;
                return (
                  <button
                    key={qId}
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      onUpdate({ graphicsQuality: qId });
                    }}
                    className={`py-2.5 px-3 rounded-xl font-bold text-sm transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-amber-400 text-[#05181d] border-amber-200 shadow-md'
                        : 'bg-[#071f25] hover:bg-[#0f3640] text-amber-100 border-amber-400/20'
                    }`}
                  >
                    {tr[profile.labelKey]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* RESOLUTION & LANGUAGE QUICK ACCESS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onOpenResolution();
              }}
              className="rounded-2xl bg-[#0e3942] hover:bg-[#134954] border border-amber-400/35 p-4 flex items-center justify-between gap-3 cursor-pointer text-start"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Monitor className="w-6 h-6 text-emerald-300 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs text-emerald-200/80 font-semibold">
                    {tr.resolution}
                  </div>
                  <div className="text-sm sm:text-base font-bold text-amber-100 truncate">
                    {tr[activeRes.labelKey]}
                  </div>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onOpenLanguage();
              }}
              className="rounded-2xl bg-[#0e3942] hover:bg-[#134954] border border-amber-400/35 p-4 flex items-center justify-between gap-3 cursor-pointer text-start"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Globe className="w-6 h-6 text-sky-300 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs text-sky-200/80 font-semibold">
                    {tr.language}
                  </div>
                  <div className="text-sm sm:text-base font-bold text-amber-100 truncate">
                    {activeLanguageLabel[lang]}
                  </div>
                </div>
              </div>
            </button>
          </div>

          {/* WINDOWS APP / ANDROID APK EXPORTER (moved here from the main menu) */}
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onOpenFlutterCode();
            }}
            className="rounded-2xl bg-[#0e3942] hover:bg-[#134954] border border-teal-400/35 p-4 flex items-center gap-3 cursor-pointer text-start"
          >
            <Code2 className="w-6 h-6 text-teal-300 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs text-teal-200/80 font-semibold">
                {tr.codeModalTitle}
              </div>
              <div className="text-sm sm:text-base font-bold text-amber-100 truncate">
                {tr.flutterCodeBtn}
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

interface ToggleSwitchProps {
  checked: boolean;
  onLabel: string;
  offLabel: string;
  onChange: (next: boolean) => void;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onLabel,
  offLabel,
  onChange,
}) => {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`min-w-[92px] px-4 py-2 rounded-full font-extrabold text-sm border transition-all cursor-pointer shrink-0 ${
        checked
          ? 'bg-emerald-500 hover:bg-emerald-400 text-[#041f18] border-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.35)]'
          : 'bg-slate-700/90 hover:bg-slate-600 text-slate-200 border-slate-500/60'
      }`}
    >
      {checked ? onLabel : offLabel}
    </button>
  );
};
