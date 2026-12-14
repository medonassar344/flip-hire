import React from 'react';
import {
  X,
  Search,
  EyeOff,
  CalendarCheck,
  Award,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Layers,
  Laptop,
  Globe,
} from 'lucide-react';
import type { Language } from '../i18n';

interface DemoGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  engineMode: 'backend' | 'demo';
  onRunSmartSearch: (query: string) => void;
  onEnableBlindMode: () => void;
  onOpenCandidatePortal: () => void;
  onStartQuickQuiz: () => void;
}

export const DemoGuideModal: React.FC<DemoGuideModalProps> = ({
  isOpen,
  onClose,
  lang,
  engineMode,
  onRunSmartSearch,
  onEnableBlindMode,
  onOpenCandidatePortal,
  onStartQuickQuiz,
}) => {
  if (!isOpen) return null;

  const isAr = lang === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const scenarios = [
    {
      icon: Search,
      accent: 'text-[#00A8B5] bg-[#00A8B5]/10 border-[#00A8B5]/30',
      title: isAr ? '1. البحث الذكي باللغة الطبيعية (عربي / إنجليزي)' : '1. Bilingual Natural Language Smart Search',
      desc: isAr
        ? 'جرّب استعلام: "مطور Flutter خبرة 3 سنوات في القاهرة متاح فوراً" وشاهد استخراج المهارات والمدينة وحساب نسب التطابق لحظياً.'
        : 'Runs semantic parsing on "مطور Flutter خبرة 3 سنوات في القاهرة متاح فوراً" extracting skills, location, experience & availability.',
      actionLabel: isAr ? 'جرّب البحث الآن' : 'Run Sample Search',
      onClick: () => {
        onRunSmartSearch('مطور Flutter خبرة 3 سنوات في القاهرة متاح فوراً');
        onClose();
      },
    },
    {
      icon: EyeOff,
      accent: 'text-[#0B2D48] dark:text-cyan-300 bg-[#0B2D48]/10 dark:bg-cyan-950/50 border-[#0B2D48]/25 dark:border-cyan-700/40',
      title: isAr ? '2. التوظيف الأعمى ومنع التحيز (Blind Hiring)' : '2. Anti-Bias Blind Screening Mode',
      desc: isAr
        ? 'يخفي الأسماء والصور والجنس والعمر بالكامل ويستبدلها برمز مهني محايد #CND-804 لتقييم الكفاءات بشفافية تامة.'
        : 'Masks names, photos, age, and gender behind anonymized #CND codes to guarantee 100% merit-based hiring.',
      actionLabel: isAr ? 'تفعيل الوضع المحايد' : 'Activate Blind Mode',
      onClick: () => {
        onEnableBlindMode();
        onClose();
      },
    },
    {
      icon: Award,
      accent: 'text-[#F48220] bg-[#F48220]/10 border-[#F48220]/30',
      title: isAr ? '3. اختبارات توثيق المهارات (10 دقائق) وبوابة المرشح' : '3. 10-Min Verified Skill Benchmarks & Candidate Portal',
      desc: isAr
        ? 'انتقل لبوابة المرشح لتجربة الاختبارات الموقوتة (≥80% تمنح شارة موثقة)، تفعيل التفرغ الفوري، والرد على دعوات المقابلة بضغطة زر.'
        : 'Explore the Candidate Portal: launch timed 10-min technical tests, toggle Immediate Availability boost, and accept interview slots.',
      actionLabel: isAr ? 'فتح بوابة المرشح' : 'Open Candidate Portal',
      onClick: () => {
        onOpenCandidatePortal();
        onClose();
      },
    },
    {
      icon: CalendarCheck,
      accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      title: isAr ? '4. دورة التوظيف المباشرة بدون محادثات (Zero-Chat)' : '4. End-to-End 1-Click Direct Interview Loop',
      desc: isAr
        ? 'أرسل دعوة مقابلة من بطاقة أي مرشح في بوابة التوظيف، ثم افتح بوابة المرشح واضغط قبول على أحد المواعيد المقترحة لتصلك إشعارات فورية.'
        : 'Send an interview invite from any candidate card, switch to Candidate Portal, and confirm a slot in 1 click with instant notifications.',
      actionLabel: isAr ? 'ابدأ الاختبار الموثق مباشرة' : 'Launch Timed Quiz',
      onClick: () => {
        onStartQuickQuiz();
        onClose();
      },
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#0E1624] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Top Banner */}
        <div className="p-6 bg-gradient-to-br from-[#0B2D48] to-[#0E3F61] text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 end-4 p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white p-1 shadow-lg shrink-0">
              <img src="./logo.jpg" alt="INJAZ" className="w-full h-full object-contain rounded-xl" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold text-cyan-200 mb-1">
                <Sparkles className="w-3 h-3 text-[#F48220]" />
                <span>{isAr ? 'دليل تحكيم وعرض منصة إنجاز' : 'INJAZ Competition Demo Walkthrough'}</span>
              </div>
              <h2 className="text-lg font-extrabold tracking-tight">
                {isAr
                  ? 'مرحباً بكم في العرض التفاعلي لمنظومة «إنجاز»'
                  : 'Welcome to the Interactive INJAZ Showcase'}
              </h2>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-slate-200">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/25 border border-white/10">
              {engineMode === 'backend' ? <Laptop className="w-3.5 h-3.5 text-[#00C4D6]" /> : <Globe className="w-3.5 h-3.5 text-[#00C4D6]" />}
              <span>
                {engineMode === 'backend'
                  ? (isAr ? 'متصل بمحرك Laravel 12 + SQLite المحلي' : 'Connected to Local Laravel 12 + SQLite')
                  : (isAr ? 'وضع الويب التفاعلي المستقل (بيانات محفوظة بالمتصفح)' : 'Interactive Browser Engine Active (Local Persistence)')}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/25 border border-white/10">
              <Layers className="w-3.5 h-3.5 text-[#F48220]" />
              <span>{isAr ? 'جاهز للعرض والتجربة التفاعلية الكاملة' : 'Full Dual-Portal Workflow Enabled'}</span>
            </span>
          </div>
        </div>

        {/* Interactive Scenarios */}
        <div className="p-6 overflow-y-auto space-y-3.5">
          {scenarios.map((sc, idx) => {
            const Icon = sc.icon;
            return (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#00A8B5]/50 transition-colors"
              >
                <div className="flex items-start gap-3.5">
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${sc.accent}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {sc.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {sc.desc}
                    </p>
                  </div>
                </div>

                <button
                  onClick={sc.onClick}
                  className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#0B2D48] hover:bg-[#0E3F61] dark:bg-[#00A8B5] dark:hover:bg-[#0094A0] text-white dark:text-slate-950 transition-colors shadow-sm"
                >
                  <span>{sc.actionLabel}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span>
            {isAr ? 'يمكنك إعادة ضبط بيانات العرض في أي وقت من صفحة الإعدادات.' : 'You can reset demo state anytime from the Settings page.'}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            {isAr ? 'ابدأ الاستكشاف' : 'Explore App'}
          </button>
        </div>
      </div>
    </div>
  );
};
