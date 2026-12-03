import React from 'react';
import { ChevronLeft, ChevronRight, Crown, Sparkles, Star, Zap } from 'lucide-react';
import { generateLevelTargets } from '../game/match3Engine';
import { GraphicsQualityId } from '../managers/graphicsManager';
import {
  formatLocalizedNumber,
  isRtlLanguage,
  LanguageCode,
  TRANSLATIONS,
} from '../managers/languageManager';
import { ItemBadge } from './ItemBadge';

interface LevelJourneyProps {
  language: LanguageCode;
  currentLevel: number;
  graphicsQuality: GraphicsQualityId;
  compact?: boolean;
}

/** Upcoming-level preview: shows which treasures each of the next levels asks you to crush. */
export const LevelJourney: React.FC<LevelJourneyProps> = ({
  language,
  currentLevel,
  graphicsQuality,
  compact = false,
}) => {
  const tr = TRANSLATIONS[language];
  const rtl = isRtlLanguage(language);
  const Arrow = rtl ? ChevronLeft : ChevronRight;
  const animated =
    graphicsQuality !== 'veryLow' && graphicsQuality !== 'low';
  const levels = [currentLevel, currentLevel + 1, currentLevel + 2, currentLevel + 3];

  return (
    <section
      className={`relative w-full overflow-hidden rounded-2xl border border-amber-300/35 bg-[#08282f]/95 ${
        compact ? 'px-2.5 py-2' : 'px-4 py-3'
      }`}
      aria-label={tr.levelJourney}
    >
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Crown className="w-4 h-4 text-amber-300 shrink-0" />
          <span className="text-xs sm:text-sm font-extrabold text-amber-100 truncate">
            {tr.levelJourney}
          </span>
        </div>
        {!compact && (
          <span className="hidden md:block text-[11px] text-emerald-200/80 font-semibold">
            {tr.milestoneEveryTen}
          </span>
        )}
        <div className="flex items-center gap-1 text-[10px] sm:text-xs text-emerald-200 font-bold shrink-0">
          <Sparkles className="w-3.5 h-3.5" />
          <span>
            {tr.moves}: {formatLocalizedNumber(30, language)}
          </span>
        </div>
      </div>

      <div className="relative z-10 mt-2 flex items-stretch justify-between gap-1">
        {levels.map((level, index) => {
          const milestone = level % 10 === 0;
          const targets = generateLevelTargets(level);
          return (
            <React.Fragment key={level}>
              <div
                className={`min-w-0 flex-1 rounded-xl border px-1 py-1.5 text-center ${
                  milestone
                    ? 'border-amber-300 bg-amber-400/20'
                    : index === 0
                      ? 'border-emerald-300/60 bg-emerald-500/15'
                      : 'border-white/10 bg-black/20'
                }`}
              >
                <div className="flex items-center justify-center gap-1">
                  {milestone && (
                    <Star className="w-3 h-3 text-amber-300 fill-amber-300" />
                  )}
                  <span className="text-[10px] sm:text-xs font-black text-amber-100">
                    {tr.level} {formatLocalizedNumber(level, language)}
                  </span>
                </div>
                <div className="mt-1 flex items-start justify-center gap-1.5">
                  {targets.map((t) => (
                    <div key={t.item} className="flex flex-col items-center">
                      <ItemBadge
                        item={t.item}
                        size={compact ? 16 : 18}
                        quality={graphicsQuality}
                      />
                      <span className="text-[9px] leading-none text-amber-200/85 mt-0.5 tabular-nums">
                        ×{formatLocalizedNumber(t.required, language)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              {index < levels.length - 1 && (
                <div className="flex items-center">
                  <Arrow className="w-3.5 h-3.5 text-amber-300/55 shrink-0" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {animated && (
        <div className="journey-runner pointer-events-none absolute bottom-0.5 start-2 z-0 text-amber-300/45">
          <Sparkles className="w-4 h-4" />
        </div>
      )}
    </section>
  );
};

interface RoyalStreakFooterProps {
  language: LanguageCode;
  graphicsQuality: GraphicsQualityId;
  streak?: number;
  home?: boolean;
  /** Grow into leftover vertical space (mobile play screen) so no empty band is left */
  fill?: boolean;
}

export const RoyalStreakFooter: React.FC<RoyalStreakFooterProps> = ({
  language,
  graphicsQuality,
  streak = 0,
  home = false,
  fill = false,
}) => {
  const tr = TRANSLATIONS[language];
  const animated =
    graphicsQuality !== 'veryLow' && graphicsQuality !== 'low';

  return (
    <div
      className={`w-full max-w-xl mx-auto flex items-center justify-center gap-3 py-1 ${
        fill ? 'flex-1 min-h-[46px] max-h-[150px]' : 'min-h-[46px]'
      }`}
    >
      <div className={`${animated ? 'royal-float' : ''} shrink-0 opacity-90`}>
        <ItemBadge item="moon" size={30} quality={graphicsQuality} />
      </div>

      <div className="min-w-0 text-center">
        <div className="flex items-center justify-center gap-1.5 text-xs font-black text-amber-200">
          <Zap className="w-3.5 h-3.5 text-amber-300" />
          <span>
            {tr.streakLabel}
            {!home && `: ×${formatLocalizedNumber(streak, language)}`}
          </span>
        </div>
        <p className="text-[10px] sm:text-xs text-emerald-100/65 truncate">
          {home ? tr.milestoneEveryTen : tr.streakEncouragement}
        </p>
      </div>

      <div
        className={`${animated ? 'royal-float royal-float-delayed' : ''} shrink-0 opacity-90`}
      >
        <ItemBadge item="star" size={30} quality={graphicsQuality} />
      </div>
    </div>
  );
};
