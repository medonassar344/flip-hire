import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { EmployerPortal } from './components/EmployerPortal';
import { CandidatePortal } from './components/CandidatePortal';
import { SettingsPortal } from './components/SettingsPortal';
import { DemoGuideModal } from './components/DemoGuideModal';
import { ToastProvider } from './components/ToastProvider';
import { translations, type Language } from './i18n';
import { api, type EngineMode } from './api';
import { getSettings } from './services/demoEngine';

const AppContent: React.FC = () => {
  const [portal, setPortal] = useState<'hr' | 'candidate' | 'settings'>('hr');
  const [lang, setLang] = useState<Language>('ar');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [blindMode, setBlindMode] = useState<boolean>(() => getSettings().enforceBlindDefault);
  const [engineMode, setEngineMode] = useState<EngineMode>('demo');
  const [showDemoGuide, setShowDemoGuide] = useState<boolean>(false);
  const [externalSearchQuery, setExternalSearchQuery] = useState<string>('');
  const [autoOpenQuizId, setAutoOpenQuizId] = useState<number | null>(null);

  const t = translations[lang];

  useEffect(() => {
    api.getEngineMode().then(setEngineMode).catch(() => setEngineMode('demo'));
  }, []);

  // Sync RTL / LTR direction and language attribute
  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  // Sync Light / Dark class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] dark:bg-[#080D16] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar
        portal={portal}
        setPortal={setPortal}
        lang={lang}
        setLang={setLang}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        blindMode={blindMode}
        setBlindMode={setBlindMode}
        onOpenDemoGuide={() => setShowDemoGuide(true)}
      />

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6">
        {portal === 'hr' ? (
          <EmployerPortal
            lang={lang}
            blindMode={blindMode}
            setBlindMode={setBlindMode}
            externalSearchQuery={externalSearchQuery}
            onConsumeExternalQuery={() => setExternalSearchQuery('')}
          />
        ) : portal === 'candidate' ? (
          <CandidatePortal
            lang={lang}
            autoOpenQuizId={autoOpenQuizId}
            onConsumeAutoQuiz={() => setAutoOpenQuizId(null)}
          />
        ) : (
          <SettingsPortal
            lang={lang}
            engineMode={engineMode}
            onSettingsChanged={(updated) => setBlindMode(updated.enforceBlindDefault)}
          />
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200/90 dark:border-slate-800/80 bg-white dark:bg-[#0B111D] py-3 px-4 sm:px-6 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#00A8B5]" />
            <span className="font-bold text-slate-700 dark:text-slate-200">
              {t.appName} ({t.appNameAr})
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span>{engineMode === 'backend' ? t.modeDesktop : t.modeWebDemo}</span>
          </div>

          <div className="flex items-center gap-3 text-[11px]">
            <span>{t.shortcutsHint}</span>
          </div>
        </div>
      </footer>

      <DemoGuideModal
        isOpen={showDemoGuide}
        onClose={() => setShowDemoGuide(false)}
        lang={lang}
        engineMode={engineMode}
        onRunSmartSearch={(q) => {
          setPortal('hr');
          setExternalSearchQuery(q);
        }}
        onEnableBlindMode={() => {
          setPortal('hr');
          setBlindMode(true);
        }}
        onOpenCandidatePortal={() => {
          setPortal('candidate');
        }}
        onStartQuickQuiz={() => {
          setPortal('candidate');
          setAutoOpenQuizId(1);
        }}
      />
    </div>
  );
};

export const App: React.FC = () => (
  <ToastProvider>
    <AppContent />
  </ToastProvider>
);

export default App;
