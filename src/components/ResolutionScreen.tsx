import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Monitor } from 'lucide-react';
import {
  isRtlLanguage,
  LanguageCode,
  TRANSLATIONS,
} from '../managers/languageManager';
import {
  RESOLUTION_PRESETS,
  ResolutionId,
} from '../managers/resolutionManager';
import { soundManager } from '../managers/soundManager';

interface ResolutionScreenProps {
  language: LanguageCode;
  selectedResolution: ResolutionId;
  onSelectResolution: (id: ResolutionId) => void;
  onBack: () => void;
}

export const ResolutionScreen: React.FC<ResolutionScreenProps> = ({
  language,
  selectedResolution,
  onSelectResolution,
  onBack,
}) => {
  const tr = TRANSLATIONS[language];
  const rtl = isRtlLanguage(language);

  return (
    <div className="w-full h-full flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-2xl max-h-[94vh] flex flex-col rounded-3xl border border-amber-400/35 bg-[#072127]/95 shadow-2xl overflow-hidden">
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
            {tr.resolution}
          </h2>

          <div className="w-10" />
        </div>

        {/* Subtitle */}
        <div className="px-5 pt-4 pb-2 text-xs sm:text-sm text-emerald-200/85 font-medium text-center">
          {tr.resSubtitle}
        </div>

        {/* Resolution List */}
        <div className="flex-1 overflow-y-auto jewel-scroll p-4 sm:p-5 space-y-2.5">
          {RESOLUTION_PRESETS.map((preset) => {
            const active = preset.id === selectedResolution;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  onSelectResolution(preset.id);
                }}
                className={`w-full rounded-2xl p-4 flex items-center justify-between gap-3 transition-all cursor-pointer border text-start ${
                  active
                    ? 'bg-gradient-to-r from-emerald-900/90 to-teal-900/90 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
                    : 'bg-[#0b2d35] hover:bg-[#103c46] border-amber-400/20'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {active ? (
                    <CheckCircle2 className="w-6 h-6 text-amber-300 shrink-0" />
                  ) : (
                    <Monitor className="w-6 h-6 text-amber-100/50 shrink-0" />
                  )}
                  <span
                    className={`text-base sm:text-lg truncate ${
                      active
                        ? 'font-extrabold text-amber-100'
                        : 'font-semibold text-amber-50/90'
                    }`}
                  >
                    {tr[preset.labelKey]}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {preset.isDefault && (
                    <span className="px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-bold">
                      {tr.resDefaultBadge}
                    </span>
                  )}
                  {active && (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-400/25 border border-emerald-300/50 text-emerald-100 text-xs font-bold">
                      {tr.resActiveBadge}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
