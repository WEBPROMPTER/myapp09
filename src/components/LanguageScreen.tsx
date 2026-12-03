import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Globe } from 'lucide-react';
import {
  isRtlLanguage,
  LanguageCode,
  TRANSLATIONS,
} from '../managers/languageManager';
import { soundManager } from '../managers/soundManager';

interface LanguageScreenProps {
  language: LanguageCode;
  onSelectLanguage: (code: LanguageCode) => void;
  onBack: () => void;
}

export const LanguageScreen: React.FC<LanguageScreenProps> = ({
  language,
  onSelectLanguage,
  onBack,
}) => {
  const tr = TRANSLATIONS[language];
  const rtl = isRtlLanguage(language);

  const options: { code: LanguageCode; label: string; isDefault?: boolean }[] = [
    { code: 'en', label: tr.lang_en, isDefault: true },
    { code: 'ur', label: tr.lang_ur },
    { code: 'zh', label: tr.lang_zh },
    { code: 'ar', label: tr.lang_ar },
    { code: 'hi', label: tr.lang_hi },
  ];

  return (
    <div className="w-full h-full flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-xl max-h-[94vh] flex flex-col rounded-3xl border border-amber-400/35 bg-[#072127]/95 shadow-2xl overflow-hidden">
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
            {tr.language}
          </h2>

          <div className="w-10" />
        </div>

        {/* Subtitle */}
        <div className="px-5 pt-4 pb-2 text-xs sm:text-sm text-sky-200/85 font-medium text-center">
          {tr.langSubtitle}
        </div>

        {/* Language List */}
        <div className="flex-1 overflow-y-auto jewel-scroll p-4 sm:p-6 space-y-3">
          {options.map((opt) => {
            const active = opt.code === language;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  onSelectLanguage(opt.code);
                }}
                className={`w-full rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 transition-all cursor-pointer border text-start ${
                  active
                    ? 'bg-gradient-to-r from-emerald-900/90 to-teal-900/90 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
                    : 'bg-[#0b2d35] hover:bg-[#103c46] border-amber-400/20'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  {active ? (
                    <CheckCircle2 className="w-6 h-6 text-amber-300 shrink-0" />
                  ) : (
                    <Globe className="w-6 h-6 text-sky-300/65 shrink-0" />
                  )}
                  <span className="text-lg sm:text-xl font-bold text-amber-50">
                    {opt.label}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {opt.isDefault && (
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
