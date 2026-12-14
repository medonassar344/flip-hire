import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Clock,
  Award,
  CheckCircle2,
  XCircle,
  ChevronRight,
  ChevronLeft,
  Check,
} from 'lucide-react';
import type { Assessment } from '../types';
import { translations, type Language } from '../i18n';
import { api } from '../api';
import { getSettings } from '../services/demoEngine';
import { useToast } from './ToastProvider';

interface AssessmentQuizModalProps {
  assessmentId: number;
  candidateId: number;
  lang: Language;
  onClose: () => void;
  onCompleted: (isVerified: boolean, score: number) => void;
}

export const AssessmentQuizModal: React.FC<AssessmentQuizModalProps> = ({
  assessmentId,
  candidateId,
  lang,
  onClose,
  onCompleted,
}) => {
  const t = translations[lang];
  const { showToast } = useToast();
  const isAr = lang === 'ar';

  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [secondsRemaining, setSecondsRemaining] = useState(10 * 60);
  const [result, setResult] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.getAssessmentDetails(assessmentId)
      .then((data) => {
        setAssessment(data);
        setSecondsRemaining((data.duration_minutes || 10) * 60);
      })
      .catch((err) => {
        showToast(isAr ? 'تعذر تحميل الاختبار' : 'Failed to load assessment', err.message, 'error');
        onClose();
      })
      .finally(() => setLoading(false));
  }, [assessmentId, isAr, onClose, showToast]);

  const handleSubmitQuiz = useCallback(async () => {
    if (submitting || !assessment) return;
    setSubmitting(true);

    try {
      const res = await api.submitAssessment(assessment.id, candidateId, answers);
      setResult(res);

      if (res.passed) {
        const title = isAr ? 'تم اجتياز التقييم الموثق!' : 'Verified Skill Badge Awarded!';
        const body = isAr
          ? `حصلت على ${res.score}% في ${assessment.skill_name} وتمت إضافة شارة التوثيق لملفك.`
          : `Scored ${res.score}% in ${assessment.skill_name}. Verified badge unlocked!`;
        showToast(title, body, 'success');

        if (window.desktopAPI?.sendNotification && getSettings().enableDesktopNotifications) {
          window.desktopAPI.sendNotification({ title, body });
        }
      } else {
        showToast(
          isAr ? 'انتهى الاختبار' : 'Assessment Graded',
          `${res.score}% — ${t.assessmentFailed}`,
          'warning'
        );
      }

      onCompleted(res.passed, res.score);
    } catch (err: any) {
      showToast(isAr ? 'خطأ في التصحيح' : 'Grading error', err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }, [answers, assessment, candidateId, isAr, onCompleted, showToast, submitting, t.assessmentFailed]);

  useEffect(() => {
    if (result || loading) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [result, loading, handleSubmitQuiz]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleSelectOption = (questionId: number, optionIdx: number) => {
    if (result) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
        <div className="bg-white dark:bg-[#0E1624] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-xs font-bold text-slate-600 dark:text-slate-300">
          {t.loadingQuiz}
        </div>
      </div>
    );
  }

  if (!assessment || !assessment.questions || assessment.questions.length === 0) return null;

  const currentQ = assessment.questions[currentIndex];
  const totalQuestions = assessment.questions.length;
  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);
  const NextArrow = isAr ? ChevronLeft : ChevronRight;
  const PrevArrow = isAr ? ChevronRight : ChevronLeft;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#0E1624] text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E6F8FA] dark:bg-[#00A8B5]/15 text-[#00A8B5] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-[#008B97] dark:text-[#00C4D6]">
                {assessment.skill_name} • {t.passingRequirement}
              </span>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                {assessment.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!result && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF4E8] dark:bg-[#F48220]/15 border border-[#F48220]/30 text-xs font-mono font-bold text-[#D96B0F] dark:text-[#FB923C] tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTime(secondsRemaining)}</span>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* RESULTS */}
        {result ? (
          <div className="py-5 space-y-5">
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-slate-500">{t.yourScore}</div>
                <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums mt-0.5">
                  {result.score}%
                </div>
                <div
                  className={`text-xs font-bold mt-1 ${
                    result.passed ? 'text-[#008B97] dark:text-[#5CE1ED]' : 'text-rose-500'
                  }`}
                >
                  {result.passed ? t.assessmentPassed : t.assessmentFailed}
                </div>
              </div>

              {result.passed ? (
                <div className="px-4 py-2 rounded-xl bg-[#E6F8FA] dark:bg-[#00A8B5]/15 border border-[#00A8B5]/40 text-[#0B2D48] dark:text-[#5CE1ED] text-xs font-extrabold flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#00A8B5]" />
                  <span>{t.verifiedBadge}</span>
                </div>
              ) : (
                <div className="px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-extrabold flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-rose-500" />
                  <span>&lt; 80%</span>
                </div>
              )}
            </div>

            <div className="space-y-2.5 max-h-64 overflow-y-auto pe-1">
              <div className="text-xs font-bold text-slate-500">{t.reviewLog}</div>
              {result.feedback?.map((item: any, idx: number) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-xl border text-xs ${
                    item.is_correct
                      ? 'bg-[#E6F8FA]/40 dark:bg-[#00A8B5]/10 border-[#00A8B5]/30'
                      : 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {item.is_correct ? (
                      <Check className="w-4 h-4 text-[#00A8B5] shrink-0 mt-0.5" />
                    ) : (
                      <X className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <div className="font-bold text-slate-900 dark:text-white" dir="ltr">
                        {item.question}
                      </div>
                      {item.explanation && (
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1" dir="ltr">
                          {item.explanation}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0B2D48] dark:bg-[#00A8B5] text-white dark:text-slate-950 hover:opacity-95 transition-opacity"
              >
                {t.closeAndReturn}
              </button>
            </div>
          </div>
        ) : (
          /* ACTIVE QUESTION */
          <div className="py-4 space-y-5">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-500 mb-1.5">
                <span>
                  {t.question} {currentIndex + 1} {t.of} {totalQuestions}
                </span>
                <span className="text-[#008B97] dark:text-[#00C4D6] tabular-nums">
                  {progressPercent}% {t.completed}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-[#00A8B5] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800" dir="ltr">
              <p className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
                {currentQ.question}
              </p>
            </div>

            <div className="space-y-2" dir="ltr">
              {currentQ.options.map((option, optIdx) => {
                const isSelected = answers[currentQ.id] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectOption(currentQ.id, optIdx)}
                    className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-[#E6F8FA] dark:bg-[#00A8B5]/20 border-[#00A8B5] text-[#0B2D48] dark:text-white font-bold'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-[#00A8B5]/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-bold ${
                          isSelected
                            ? 'bg-[#0B2D48] dark:bg-[#00A8B5] text-white dark:text-slate-950'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{option}</span>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[#00A8B5] shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                className="flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
              >
                <PrevArrow className="w-4 h-4" />
                <span>{t.stepPrev}</span>
              </button>

              {currentIndex < totalQuestions - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1))}
                  className="flex items-center gap-1 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0B2D48] dark:bg-[#00A8B5] text-white dark:text-slate-950 hover:opacity-95"
                >
                  <span>{t.stepNext}</span>
                  <NextArrow className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmitQuiz}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-[#00A8B5] hover:bg-[#008B97] text-white transition-colors disabled:opacity-50"
                >
                  <Award className="w-4 h-4" />
                  <span>{submitting ? t.evaluating : t.submitAssessment}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
