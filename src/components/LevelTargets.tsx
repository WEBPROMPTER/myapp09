import React from 'react';
import { Check, Target as TargetIcon } from 'lucide-react';
import { LevelTarget } from '../game/match3Engine';
import { PakistaniItem } from '../game/pakistaniRenderer';
import { GraphicsQualityId } from '../managers/graphicsManager';
import {
  formatLocalizedNumber,
  LanguageCode,
  TRANSLATIONS,
} from '../managers/languageManager';
import { ItemBadge } from './ItemBadge';

interface LevelTargetsPanelProps {
  targets: LevelTarget[];
  language: LanguageCode;
  graphicsQuality: GraphicsQualityId;
  /** mobile: horizontal chips above the board · side: PC side panel · modal: end-of-level summary */
  variant?: 'mobile' | 'side' | 'modal';
}

export const LevelTargetsPanel: React.FC<LevelTargetsPanelProps> = ({
  targets,
  language,
  graphicsQuality,
  variant = 'mobile',
}) => {
  const tr = TRANSLATIONS[language];
  const itemNames: Record<PakistaniItem, string> = {
    mango: tr.itemMango,
    moon: tr.itemMoon,
    star: tr.itemStar,
    gem: tr.itemGem,
    flower: tr.itemFlower,
    diamond: tr.itemDiamond,
  };

  const totalRequired = targets.reduce((sum, t) => sum + t.required, 0);
  const totalCollected = targets.reduce(
    (sum, t) => sum + Math.min(t.collected, t.required),
    0
  );
  const overallPct = Math.min(
    100,
    Math.round((totalCollected / Math.max(1, totalRequired)) * 100)
  );

  const rows = targets.map((t) => {
    const collected = Math.min(t.collected, t.required);
    const done = collected >= t.required;
    const pct = Math.round((collected / Math.max(1, t.required)) * 100);
    return { ...t, collectedSafe: collected, done, pct };
  });

  if (variant === 'modal') {
    return (
      <div className="rounded-2xl bg-[#05181d] border border-amber-400/25 p-3.5 space-y-2.5 text-start">
        <div className="text-xs font-bold text-amber-200/85">{tr.crushThese}</div>
        {rows.map((t) => (
          <div key={t.item} className="flex items-center gap-2.5">
            <ItemBadge item={t.item} size={30} quality={graphicsQuality} />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-amber-100 truncate">
                {itemNames[t.item]}
              </div>
              <div className="w-full h-1.5 rounded-full bg-black/50 overflow-hidden mt-1">
                <div
                  className="h-full bg-emerald-400 rounded-full"
                  style={{ width: `${t.pct}%` }}
                />
              </div>
            </div>
            <div className="text-sm font-black text-white tabular-nums">
              {formatLocalizedNumber(t.collectedSafe, language)}
              <span className="text-amber-200/60">
                /{formatLocalizedNumber(t.required, language)}
              </span>
            </div>
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                t.done ? 'bg-emerald-500' : 'bg-rose-500/25'
              }`}
            >
              {t.done ? (
                <Check className="w-4 h-4 text-white" />
              ) : (
                <span className="text-[10px] font-black text-rose-200">
                  {formatLocalizedNumber(t.required - t.collectedSafe, language)}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'side') {
    return (
      <div className="rounded-2xl bg-[#0b2d35] border border-amber-400/25 p-3 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-amber-100/85">
          <span className="flex items-center gap-1.5">
            <TargetIcon className="w-4 h-4 text-amber-300" />
            {tr.levelTarget}
          </span>
          <span className="text-emerald-300 tabular-nums">{overallPct}%</span>
        </div>
        {rows.map((t) => (
          <div key={t.item} className="flex items-center gap-2">
            <ItemBadge item={t.item} size={26} quality={graphicsQuality} />
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-bold text-amber-100 truncate">
                {itemNames[t.item]}
              </div>
              <div className="w-full h-1.5 rounded-full bg-black/50 overflow-hidden mt-1">
                <div
                  className="h-full bg-emerald-400 rounded-full transition-all duration-200"
                  style={{ width: `${t.pct}%` }}
                />
              </div>
            </div>
            <div
              className={`text-xs font-black tabular-nums ${
                t.done ? 'text-emerald-300' : 'text-white'
              }`}
            >
              {formatLocalizedNumber(t.collectedSafe, language)}/
              {formatLocalizedNumber(t.required, language)}
            </div>
          </div>
        ))}
        <div className="w-full h-2 rounded-full bg-black/50 overflow-hidden border border-white/10">
          <div
            style={{ width: `${overallPct}%` }}
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-yellow-300 transition-all duration-200"
          />
        </div>
      </div>
    );
  }

  // Mobile: compact horizontal mission chips, one per target treasure
  return (
    <div className="rounded-2xl border border-amber-400/35 bg-[#061e24]/92 px-2.5 py-2">
      <div className="flex items-center justify-between text-[11px] font-bold">
        <span className="flex items-center gap-1.5 text-amber-100/90">
          <TargetIcon className="w-3.5 h-3.5 text-amber-300" />
          {tr.levelTarget}
        </span>
        <span className="text-emerald-300 tabular-nums">{overallPct}%</span>
      </div>
      <div
        className="mt-1.5 grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${Math.max(1, rows.length)}, minmax(0, 1fr))` }}
      >
        {rows.map((t) => (
          <div
            key={t.item}
            className={`relative rounded-xl px-1.5 py-1.5 flex items-center gap-1.5 border ${
              t.done
                ? 'bg-emerald-500/15 border-emerald-300/50'
                : 'bg-black/25 border-white/10'
            }`}
          >
            <ItemBadge item={t.item} size={28} quality={graphicsQuality} />
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-black text-white leading-none tabular-nums">
                {formatLocalizedNumber(t.collectedSafe, language)}
                <span className="text-amber-200/70 text-[11px]">
                  /{formatLocalizedNumber(t.required, language)}
                </span>
              </div>
              <div className="text-[9px] text-amber-100/70 truncate mt-0.5">
                {itemNames[t.item]}
              </div>
              <div className="w-full h-1 rounded-full bg-black/50 mt-1 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 rounded-full transition-all duration-200"
                  style={{ width: `${t.pct}%` }}
                />
              </div>
            </div>
            {t.done && (
              <div className="absolute -top-1.5 -end-1.5 w-4.5 h-4.5 rounded-full bg-emerald-500 border border-emerald-200 flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
