import React from 'react';
import {
  Briefcase,
  UserCheck,
  EyeOff,
  Eye,
  Moon,
  Sun,
  Languages,
  Settings,
  Compass,
} from 'lucide-react';
import { translations, Language } from '../i18n';

interface NavbarProps {
  portal: 'hr' | 'candidate' | 'settings';
  setPortal: (p: 'hr' | 'candidate' | 'settings') => void;
  lang: Language;
  setLang: (l: Language) => void;
  darkMode: boolean;
  setDarkMode: (d: boolean) => void;
  blindMode: boolean;
  setBlindMode: (b: boolean) => void;
  onOpenDemoGuide: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  portal,
  setPortal,
  lang,
  setLang,
  darkMode,
  setDarkMode,
  blindMode,
  setBlindMode,
  onOpenDemoGuide,
}) => {
  const t = translations[lang];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-[#0B111D]/90 backdrop-blur-lg transition-colors">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Official INJAZ Brand */}
          <button
            type="button"
            onClick={() => setPortal('hr')}
            className="flex items-center gap-3 text-start group focus:outline-none"
          >
            <div className="w-10 h-10 rounded-full bg-white p-0.5 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
              <img
                src="./logo.jpg"
                alt="INJAZ Logo"
                className="w-full h-full object-contain rounded-full"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/logo.jpg';
                }}
              />
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base sm:text-lg tracking-tight text-[#0B2D48] dark:text-white leading-none">
                  {lang === 'ar' ? 'إنجاز' : 'INJAZ'}
                </span>
                <span className="hidden sm:inline text-xs font-bold text-[#00A8B5] tracking-wide">
                  {lang === 'ar' ? 'INJAZ' : 'إنجاز'}
                </span>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden md:inline mt-0.5">
                {t.appSub}
              </span>
            </div>
          </button>

          {/* Portal Switcher */}
          <nav className="flex items-center bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setPortal('hr')}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                portal === 'hr'
                  ? 'bg-white dark:bg-[#00A8B5] text-[#0B2D48] dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>{t.portalA}</span>
            </button>
            <button
              type="button"
              onClick={() => setPortal('candidate')}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                portal === 'candidate'
                  ? 'bg-white dark:bg-[#00A8B5] text-[#0B2D48] dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>{t.portalB}</span>
            </button>
          </nav>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Blind Mode Quick Toggle (Employer Portal) */}
            {portal === 'hr' && (
              <button
                type="button"
                onClick={() => setBlindMode(!blindMode)}
                title={t.blindHiringDesc}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                  blindMode
                    ? 'bg-[#0B2D48] text-white border-[#0B2D48] dark:bg-[#00A8B5]/15 dark:text-[#00C4D6] dark:border-[#00A8B5] shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {blindMode ? (
                  <EyeOff className="w-3.5 h-3.5 text-[#F48220]" />
                ) : (
                  <Eye className="w-3.5 h-3.5 text-slate-500" />
                )}
                <span className="hidden lg:inline">
                  {blindMode ? t.blindHiringOn : t.blindHiringOff}
                </span>
              </button>
            )}

            {/* Demo Walkthrough Button for Judges */}
            <button
              type="button"
              onClick={onOpenDemoGuide}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FFF4E8] dark:bg-[#F48220]/15 text-[#D96B0F] dark:text-[#FB923C] border border-[#F48220]/30 hover:bg-[#FFEAD2] dark:hover:bg-[#F48220]/25 transition-colors"
            >
              <Compass className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t.demoGuideBtn}</span>
            </button>

            {/* Language Switch */}
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <Languages className="w-3.5 h-3.5 text-[#00A8B5]" />
              <span>{t.language}</span>
            </button>

            {/* Light/Dark Theme Switch */}
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              title={darkMode ? t.lightMode : t.darkMode}
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-[#F48220]" />
              ) : (
                <Moon className="w-4 h-4 text-[#0B2D48]" />
              )}
            </button>

            {/* Settings */}
            <button
              type="button"
              onClick={() => setPortal('settings')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                portal === 'settings'
                  ? 'bg-[#0B2D48] text-white border-[#0B2D48] dark:bg-[#00A8B5] dark:text-slate-950 dark:border-[#00A8B5]'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
              title={t.portalSettings}
            >
              <Settings className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.portalSettings}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
