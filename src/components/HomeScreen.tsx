import React, { useState } from 'react';
import {
  Check,
  Copy,
  Globe,
  Monitor,
  Phone,
  Play,
  Settings,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { ALL_PAKISTANI_ITEMS, PakistaniItem } from '../game/pakistaniRenderer';
import { GraphicsQualityId } from '../managers/graphicsManager';
import {
  formatLocalizedNumber,
  LanguageCode,
  TRANSLATIONS,
} from '../managers/languageManager';
import { soundManager } from '../managers/soundManager';
import { ItemBadge } from './ItemBadge';
import { LevelJourney, RoyalStreakFooter } from './LevelJourney';

export const DEVELOPER_CONTACT_NUMBER = '03451273905';

interface HomeScreenProps {
  language: LanguageCode;
  graphicsQuality: GraphicsQualityId;
  bestScore: number;
  highestLevel: number;
  onPlay: () => void;
  onOpenSettings: () => void;
  onOpenResolution: () => void;
  onOpenLanguage: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  language,
  graphicsQuality,
  bestScore,
  highestLevel,
  onPlay,
  onOpenSettings,
  onOpenResolution,
  onOpenLanguage,
}) => {
  const tr = TRANSLATIONS[language];
  const [copiedPhone, setCopiedPhone] = useState(false);

  const highVisuals =
    graphicsQuality === 'high' ||
    graphicsQuality === 'ultra' ||
    graphicsQuality === 'ultraHd';

  const itemNameMap: Record<PakistaniItem, string> = {
    mango: tr.itemMango,
    moon: tr.itemMoon,
    star: tr.itemStar,
    gem: tr.itemGem,
    flower: tr.itemFlower,
    diamond: tr.itemDiamond,
  };

  const handleCopyContact = async () => {
    soundManager.playClick();
    try {
      await navigator.clipboard.writeText(DEVELOPER_CONTACT_NUMBER);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 1800);
    } catch {
      // Ignore clipboard restriction
    }
  };

  return (
    <div className="w-full h-full overflow-y-auto jewel-scroll">
      <div className="min-h-full w-full max-w-2xl mx-auto flex flex-col justify-start sm:justify-center gap-2.5 px-3 py-3 sm:px-6 sm:py-5">
        <LevelJourney
          language={language}
          currentLevel={highestLevel}
          graphicsQuality={graphicsQuality}
        />

        <div
          className={`w-full max-w-xl self-center rounded-3xl border border-amber-400/35 bg-[#072127]/92 px-5 py-5 sm:px-8 sm:py-7 text-center ${
          highVisuals
            ? 'shadow-[0_20px_60px_rgba(0,0,0,0.65),0_0_40px_rgba(245,158,11,0.14)] backdrop-blur-md'
            : ''
        }`}
      >
        {/* Top Offline Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-400/30 text-emerald-200 text-xs sm:text-sm font-semibold mb-3">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{tr.offlineBadge}</span>
        </div>

        {/* Title & Subtitle */}
        <div className="flex items-center justify-center gap-2.5 mb-1">
          <Sparkles className="w-7 h-7 text-amber-300 shrink-0" />
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 py-1">
            {tr.gameTitle}
          </h1>
          <Sparkles className="w-7 h-7 text-amber-300 shrink-0" />
        </div>
        <p className="text-amber-100/75 text-sm sm:text-base font-medium mb-4">
          {tr.gameSubtitle}
        </p>

        {/* Showcase of All 6 Pakistani Treasures */}
        <div className="grid grid-cols-6 gap-1.5 sm:gap-2 bg-[#05171b]/85 border border-amber-400/20 rounded-2xl p-2.5 mb-4">
          {ALL_PAKISTANI_ITEMS.map((item) => (
            <div
              key={item}
              className="flex flex-col items-center justify-center py-1 rounded-xl bg-white/[0.03]"
            >
              <ItemBadge item={item} size={36} quality={graphicsQuality} />
              <span className="text-[11px] sm:text-xs text-amber-100/85 font-medium mt-1 truncate max-w-full px-1">
                {itemNameMap[item]}
              </span>
            </div>
          ))}
        </div>

        {/* Player Progress Pills */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-200 text-sm font-bold">
            <Trophy className="w-4 h-4 text-amber-300 shrink-0" />
            <span>
              {tr.bestScore}: {formatLocalizedNumber(bestScore, language)}
            </span>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/15 border border-teal-400/30 text-teal-100 text-sm font-bold">
            <span>
              {tr.level}: {formatLocalizedNumber(highestLevel, language)}
            </span>
          </div>
        </div>

        {/* Primary Play Button */}
        <button
          type="button"
          onClick={() => {
            soundManager.playClick();
            onPlay();
          }}
          className={`w-full py-3.5 sm:py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:from-amber-300 hover:to-orange-400 active:scale-[0.99] text-[#05181c] font-black text-xl sm:text-2xl flex items-center justify-center gap-3 cursor-pointer transition-transform mb-3 border-2 border-amber-200 ${
            highVisuals ? 'shadow-[0_8px_28px_rgba(245,158,11,0.45)]' : ''
          }`}
        >
          <Play className="w-7 h-7 fill-current shrink-0" />
          <span>{tr.play}</span>
        </button>

        {/* Secondary Navigation Grid: Settings, Resolution, Language */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-3">
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onOpenSettings();
            }}
            className="py-2.5 sm:py-3 px-4 rounded-xl bg-[#0d353e] hover:bg-[#134752] border border-amber-400/35 text-amber-100 font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Settings className="w-5 h-5 text-amber-300 shrink-0" />
            <span className="truncate">{tr.settings}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onOpenResolution();
            }}
            className="py-2.5 sm:py-3 px-4 rounded-xl bg-[#0d353e] hover:bg-[#134752] border border-amber-400/35 text-amber-100 font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Monitor className="w-5 h-5 text-emerald-300 shrink-0" />
            <span className="truncate">{tr.resolution}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onOpenLanguage();
            }}
            className="py-2.5 sm:py-3 px-4 rounded-xl bg-[#0d353e] hover:bg-[#134752] border border-amber-400/35 text-amber-100 font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Globe className="w-5 h-5 text-sky-300 shrink-0" />
            <span className="truncate">{tr.language}</span>
          </button>
        </div>

        {/* Developer Contact (03451273905) — single clean row on the main menu */}
        <div className="w-full rounded-xl bg-emerald-950/70 border border-emerald-400/35 px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Phone className="w-4 h-4 text-emerald-300 shrink-0" />
            <span className="text-xs sm:text-sm font-bold text-emerald-100 truncate">
              {tr.contactLabel}:
            </span>
            <a
              href={`tel:${DEVELOPER_CONTACT_NUMBER}`}
              dir="ltr"
              className="text-sm sm:text-base font-black tracking-wide text-amber-300 hover:text-amber-200"
            >
              {DEVELOPER_CONTACT_NUMBER}
            </a>
          </div>

          <button
            type="button"
            onClick={handleCopyContact}
            aria-label={tr.contactLabel}
            title={tr.contactLabel}
            className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-amber-100 text-xs font-semibold cursor-pointer"
          >
            {copiedPhone ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" />
                <span>{tr.contactCopied}</span>
              </>
            ) : (
              <Copy className="w-3.5 h-3.5 text-amber-300" />
            )}
          </button>
        </div>
        </div>

        <RoyalStreakFooter
          language={language}
          graphicsQuality={graphicsQuality}
          home
        />
      </div>
    </div>
  );
};
