import React, { useState, useEffect, useCallback } from 'react';
import {
  Zap,
  Award,
  BarChart2,
  Inbox,
  Check,
  Plus,
  Sparkles,
  UserCircle2,
  Star,
} from 'lucide-react';
import type {
  Candidate,
  Assessment,
  Interview,
  ProfileAnalyticsData,
  InterviewSlot,
} from '../types';
import { translations, type Language } from '../i18n';
import { api } from '../api';
import { getSettings } from '../services/demoEngine';
import { ProfileBuilderModal } from './ProfileBuilderModal';
import { AssessmentQuizModal } from './AssessmentQuizModal';
import { AvatarBadge } from './AvatarBadge';
import { useToast } from './ToastProvider';

interface CandidatePortalProps {
  lang: Language;
  autoOpenQuizId?: number | null;
  onConsumeAutoQuiz?: () => void;
}

export const CandidatePortal: React.FC<CandidatePortalProps> = ({
  lang,
  autoOpenQuizId,
  onConsumeAutoQuiz,
}) => {
  const t = translations[lang];
  const { showToast } = useToast();

  const [allCandidates, setAllCandidates] = useState<Candidate[]>([]);
  const [activeCandidateId, setActiveCandidateId] = useState<number>(1);
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [topTalent, setTopTalent] = useState<Candidate[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [analytics, setAnalytics] = useState<ProfileAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showProfileBuilder, setShowProfileBuilder] = useState(false);
  const [activeQuizId, setActiveQuizId] = useState<number | null>(null);
  const [selectedInterviewSlots, setSelectedInterviewSlots] = useState<Record<number, InterviewSlot>>({});

  useEffect(() => {
    if (autoOpenQuizId) {
      setActiveQuizId(autoOpenQuizId);
      onConsumeAutoQuiz?.();
    }
  }, [autoOpenQuizId, onConsumeAutoQuiz]);

  const loadData = useCallback(async (targetId = activeCandidateId) => {
    try {
      setLoading(true);
      const list = await api.listCandidatesForSwitcher();
      setAllCandidates(list);

      const resolvedId = list.some((c) => c.id === targetId) ? targetId : (list[0]?.id || 1);
      if (resolvedId !== activeCandidateId) {
        setActiveCandidateId(resolvedId);
      }

      const [cand, assessList, talentList, interviewList, analyticsData] = await Promise.all([
        api.getCandidate(resolvedId, false),
        api.getAssessments(),
        api.getTopTalent(),
        api.getInterviews(resolvedId),
        api.getAnalytics(resolvedId),
      ]);

      setCandidate(cand);
      setAssessments(assessList);
      setTopTalent(talentList);
      setInterviews(interviewList);
      setAnalytics(analyticsData);
    } catch (err) {
      console.error('Error loading candidate portal data:', err);
    } finally {
      setLoading(false);
    }
  }, [activeCandidateId]);

  useEffect(() => {
    loadData(activeCandidateId);
  }, [activeCandidateId, loadData]);

  const handleToggleAvailability = async () => {
    if (!candidate) return;
    try {
      const res = await api.toggleAvailability(candidate.id);
      setCandidate({
        ...candidate,
        is_available_immediately: res.is_available_immediately,
      });

      const title = lang === 'ar' ? 'تم تحديث التفرغ الفوري' : 'Availability Updated';
      showToast(title, res.message, res.is_available_immediately ? 'success' : 'info');

      if (window.desktopAPI?.sendNotification && getSettings().enableDesktopNotifications) {
        window.desktopAPI.sendNotification({ title, body: res.message });
      }
    } catch (err: any) {
      showToast(lang === 'ar' ? 'تعذر التحديث' : 'Update failed', err.message, 'error');
    }
  };

  const handleToggleTopTalent = async () => {
    if (!candidate) return;
    try {
      const res = await api.toggleTopTalent(candidate.id);
      setCandidate({
        ...candidate,
        is_top_talent: res.is_top_talent,
      });
      showToast(
        lang === 'ar' ? 'قائمة نخبة الأسبوع' : 'Top Talent Showcase',
        res.message,
        res.is_top_talent ? 'success' : 'info'
      );
      const updatedTalent = await api.getTopTalent();
      setTopTalent(updatedTalent);
    } catch (err: any) {
      showToast(lang === 'ar' ? 'تعذر التحديث' : 'Update failed', err.message, 'error');
    }
  };

  const handleRespondInterview = async (
    interviewId: number,
    action: 'accept' | 'decline'
  ) => {
    const slot = selectedInterviewSlots[interviewId];
    if (action === 'accept' && !slot) {
      showToast(
        lang === 'ar' ? 'اختر موعداً أولاً' : 'Pick a slot first',
        lang === 'ar'
          ? 'اضغط على أحد المواعيد المقترحة داخل الدعوة قبل تأكيد القبول.'
          : 'Select one of the offered timeslots inside the invitation first.',
        'warning'
      );
      return;
    }

    try {
      const res = await api.respondToInterview(interviewId, action, slot);

      const notifTitle =
        action === 'accept'
          ? (lang === 'ar' ? 'تم تأكيد المقابلة بنجاح' : 'Interview Confirmed')
          : (lang === 'ar' ? 'تم الاعتذار عن المقابلة' : 'Interview Declined');

      const notifBody =
        action === 'accept'
          ? (lang === 'ar'
              ? `تم تثبيت موعدك مع ${res.data.employer_name} بتاريخ ${slot?.date} الساعة ${slot?.time}`
              : `Confirmed with ${res.data.employer_name} for ${slot?.date} at ${slot?.time}`)
          : (lang === 'ar' ? 'تم إخطار مسؤول التوظيف باعتذارك.' : 'The employer has been notified.');

      showToast(notifTitle, notifBody, action === 'accept' ? 'success' : 'info');

      if (window.desktopAPI?.sendNotification && getSettings().enableDesktopNotifications) {
        window.desktopAPI.sendNotification({ title: notifTitle, body: notifBody });
      }

      if (candidate) {
        const updated = await api.getInterviews(candidate.id);
        setInterviews(updated);
      }
    } catch (err: any) {
      showToast(
        lang === 'ar' ? 'خطأ في الرد على الدعوة' : 'Failed to respond',
        err?.response?.data?.message || err.message,
        'error'
      );
    }
  };

  if (loading && !candidate) {
    return (
      <div className="py-24 text-center text-xs text-slate-500 space-y-3">
        <div className="w-8 h-8 border-2 border-[#00A8B5] border-t-transparent rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Candidate Profile Switcher Bar for Live Demos */}
      {allCandidates.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white dark:bg-[#0E1624] border border-slate-200 dark:border-slate-800 text-xs">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-semibold">
            <UserCircle2 className="w-4 h-4 text-[#00A8B5]" />
            <span>{t.switchCandidateLabel}</span>
            <select
              value={activeCandidateId}
              onChange={(e) => setActiveCandidateId(Number(e.target.value))}
              className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#00A8B5]"
            >
              {allCandidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} (#{c.candidate_code}) — {c.title}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleToggleTopTalent}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-bold border transition-all ${
              candidate?.is_top_talent
                ? 'bg-[#FFF4E8] dark:bg-[#F48220]/15 text-[#D96B0F] dark:text-[#FB923C] border-[#F48220]/40'
                : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#F48220]'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${candidate?.is_top_talent ? 'fill-[#F48220] text-[#F48220]' : ''}`} />
            <span>{candidate?.is_top_talent ? t.topTalentOptInOn : t.topTalentOptInOff}</span>
          </button>
        </div>
      )}

      {/* 1. CANDIDATE STUDIO HERO CARD */}
      <section className="bg-white dark:bg-[#0E1624] rounded-2xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <AvatarBadge
              name={candidate?.name || 'Candidate'}
              avatarUrl={candidate?.avatar_url}
              isAvailable={Boolean(candidate?.is_available_immediately)}
              size="lg"
            />

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {candidate?.name}
                </h1>
                <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  #{candidate?.candidate_code}
                </span>
                {candidate?.is_top_talent && (
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFF4E8] dark:bg-[#F48220]/15 text-[#D96B0F] dark:text-[#FB923C] border border-[#F48220]/30">
                    {t.topTalentBadge}
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium mt-0.5">
                {candidate?.title} • {candidate?.location}
              </p>

              <div className="mt-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${
                    candidate?.is_available_immediately
                      ? 'bg-[#E6F8FA] dark:bg-[#00A8B5]/15 text-[#008B97] dark:text-[#5CE1ED] border-[#00A8B5]/35'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      candidate?.is_available_immediately ? 'bg-[#00A8B5] animate-pulse' : 'bg-slate-400'
                    }`}
                  />
                  {candidate?.is_available_immediately
                    ? t.availabilityBoostActive
                    : t.availabilityStandard}
                </span>
              </div>
            </div>
          </div>

          {/* Primary Candidate Actions */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
            <button
              type="button"
              onClick={() => setShowProfileBuilder(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              <Plus className="w-4 h-4 text-[#00A8B5]" />
              <span>{t.profileBuilder}</span>
            </button>

            {/* Instant Availability Prominent Switch */}
            <button
              type="button"
              onClick={handleToggleAvailability}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border shadow-sm ${
                candidate?.is_available_immediately
                  ? 'bg-[#F48220] hover:bg-[#D96B0F] text-white border-[#F48220]'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-[#F48220]'
              }`}
            >
              <Zap
                className={`w-4 h-4 ${
                  candidate?.is_available_immediately ? 'fill-white' : 'text-slate-400'
                }`}
              />
              <span>
                {candidate?.is_available_immediately ? t.availabilityOn : t.availabilityOff}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. GRID: SMART INTERVIEW INBOX + TRANSPARENT PROFILE ANALYTICS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Smart Interview Inbox */}
        <section className="bg-white dark:bg-[#0E1624] rounded-2xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Inbox className="w-4 h-4 text-[#00A8B5]" />
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {t.interviewInbox}
              </h2>
            </div>
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 tabular-nums">
              {interviews.length} {t.totalInvites}
            </span>
          </div>

          {interviews.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-12 text-center leading-relaxed">
              {t.inboxEmpty}
            </p>
          ) : (
            <div className="space-y-3.5 max-h-[440px] overflow-y-auto pe-1">
              {interviews.map((invite) => {
                const isPending = invite.status === 'pending';
                const isAccepted = invite.status === 'accepted';
                const currentSelected = selectedInterviewSlots[invite.id];

                return (
                  <div
                    key={invite.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 space-y-3 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                            {invite.employer_name}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isPending
                                ? 'bg-[#FFF4E8] dark:bg-[#F48220]/15 text-[#D96B0F] dark:text-[#FB923C]'
                                : isAccepted
                                ? 'bg-[#E6F8FA] dark:bg-[#00A8B5]/15 text-[#008B97] dark:text-[#5CE1ED]'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {isPending
                              ? t.statusPending
                              : isAccepted
                              ? t.statusAccepted
                              : t.statusDeclined}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 font-semibold mt-0.5">
                          {invite.job_title}
                        </p>
                      </div>

                      <span className="text-[11px] font-semibold text-[#008B97] dark:text-[#00C4D6] bg-[#E6F8FA] dark:bg-[#00A8B5]/15 px-2.5 py-0.5 rounded-lg shrink-0">
                        {invite.interview_mode === 'online' ? t.onlineMeeting : t.officeMeeting}
                      </span>
                    </div>

                    {invite.notes && (
                      <p
                        className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-[#0E1624] p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 leading-relaxed"
                        dir="auto"
                      >
                        "{invite.notes}"
                      </p>
                    )}

                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate flex items-center gap-1.5">
                      <span>📍</span>
                      <span className="truncate">{invite.location_or_link}</span>
                    </div>

                    {isAccepted && invite.selected_slot && (
                      <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#E6F8FA] dark:bg-[#00A8B5]/15 text-[#0B2D48] dark:text-[#5CE1ED] text-xs font-bold border border-[#00A8B5]/35">
                        <Check className="w-4 h-4 text-[#00A8B5] shrink-0" />
                        <span>
                          {t.confirmedAt} {invite.selected_slot.date} • {invite.selected_slot.time}
                        </span>
                      </div>
                    )}

                    {isPending && (
                      <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                        <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">
                          {t.proposedTimes}
                        </label>
                        <div className="space-y-1.5">
                          {invite.proposed_slots.map((slot) => {
                            const isSlotChosen = currentSelected?.id === slot.id;
                            return (
                              <button
                                key={slot.id}
                                type="button"
                                onClick={() =>
                                  setSelectedInterviewSlots((prev) => ({
                                    ...prev,
                                    [invite.id]: slot,
                                  }))
                                }
                                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-start text-xs font-mono transition-all border ${
                                  isSlotChosen
                                    ? 'bg-[#0B2D48] dark:bg-[#00A8B5] text-white dark:text-slate-950 border-[#0B2D48] dark:border-[#00A8B5] font-bold'
                                    : 'bg-white dark:bg-[#0E1624] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#00A8B5]'
                                }`}
                              >
                                <span className="truncate">
                                  {slot.label || `${slot.date} • ${slot.time}`}
                                </span>
                                {isSlotChosen && <Check className="w-4 h-4 shrink-0 ms-1" />}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() => handleRespondInterview(invite.id, 'accept')}
                            className="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-[#00A8B5] hover:bg-[#008B97] text-white transition-colors shadow-sm"
                          >
                            {t.acceptInvite}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRespondInterview(invite.id, 'decline')}
                            className="py-2 px-3 rounded-xl text-xs font-bold text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                          >
                            {t.declineInvite}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Transparent Profile Analytics */}
        <section className="bg-white dark:bg-[#0E1624] rounded-2xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-[#00A8B5]" />
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {t.analyticsTitle}
              </h2>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span>{t.analyticsViews}:</span>
              <strong className="text-[#0B2D48] dark:text-[#00C4D6] font-mono tabular-nums text-base font-extrabold">
                {analytics?.total_views || 0}
              </strong>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
              {t.analyticsKeywords}
            </h3>
            <div className="space-y-1.5">
              {analytics?.recent_search_keywords && analytics.recent_search_keywords.length > 0 ? (
                analytics.recent_search_keywords.map((kw, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 text-xs"
                  >
                    <span className="text-slate-800 dark:text-slate-200 font-semibold" dir="auto">
                      "{kw.search_query}"
                    </span>
                    <span className="text-[#008B97] dark:text-[#00C4D6] font-bold font-mono tabular-nums shrink-0 ms-2">
                      {kw.count} {t.keywordMatches}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.noKeywordsYet}</p>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
              {t.optimizationTips}
            </h3>
            <div className="space-y-2">
              {analytics?.actionable_optimization_tips.map((tip, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
                >
                  ⚡ {tip}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 3. VERIFIED SKILL ASSESSMENTS (10-MIN TIMED BENCHMARKS) */}
      <section className="bg-white dark:bg-[#0E1624] rounded-2xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#00A8B5]" />
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {t.assessmentsTitle}
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.assessmentsDesc}
            </p>
          </div>
          <span className="text-xs font-bold text-[#008B97] dark:text-[#00C4D6] px-2.5 py-1 rounded-lg bg-[#E6F8FA] dark:bg-[#00A8B5]/15">
            {t.passingRequirement}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {assessments.map((quiz) => {
            const matchingSkill = candidate?.candidate_skills?.find(
              (cs) => cs.skill?.name === quiz.skill_name && cs.is_verified
            );
            const isVerified = Boolean(matchingSkill);

            return (
              <div
                key={quiz.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-extrabold text-[#0B2D48] dark:text-white">
                      {quiz.skill_name}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">
                      {quiz.duration_minutes}m
                    </span>
                  </div>
                  <h4 className="text-xs font-semibold text-slate-600 dark:text-slate-300 leading-snug">
                    {quiz.title}
                  </h4>
                </div>

                {isVerified ? (
                  <div className="flex items-center justify-between p-2 rounded-xl bg-[#E6F8FA] dark:bg-[#00A8B5]/15 text-[#0B2D48] dark:text-[#5CE1ED] text-xs font-bold border border-[#00A8B5]/35">
                    <span className="flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 text-[#00A8B5]" />
                      <span>
                        {t.verifiedScoreBadge} ({matchingSkill?.assessment_score}%)
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveQuizId(quiz.id)}
                      className="text-[11px] underline hover:opacity-80"
                    >
                      {t.retakeAssessment}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveQuizId(quiz.id)}
                    className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-[#0B2D48] hover:bg-[#0E3F61] dark:bg-[#00A8B5] dark:hover:bg-[#0094A0] text-white dark:text-slate-950 transition-colors"
                  >
                    {t.startAssessment}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. REVERSE PITCHING ("TOP TALENT THIS WEEK") */}
      <section className="bg-gradient-to-br from-[#0B2D48] to-[#0E3F61] text-white rounded-2xl p-6 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-white/15">
          <div>
            <h2 className="text-sm font-extrabold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#F48220]" />
              <span>{t.reversePitchTitle}</span>
            </h2>
            <p className="text-xs text-cyan-100/80 mt-0.5">{t.reversePitchDesc}</p>
          </div>
          <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-white/15 text-cyan-100">
            {t.showcaseBadge}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {topTalent.slice(0, 4).map((talent) => (
            <div
              key={talent.id}
              onClick={() => setActiveCandidateId(talent.id)}
              className="cursor-pointer p-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 space-y-2.5 text-xs transition-colors"
            >
              <div className="flex items-center gap-3">
                <AvatarBadge
                  name={talent.name}
                  avatarUrl={talent.avatar_url}
                  isAvailable={talent.is_available_immediately}
                  size="sm"
                />
                <div className="min-w-0">
                  <h4 className="font-bold text-white truncate">{talent.name}</h4>
                  <p className="text-[11px] text-cyan-100/80 truncate">{talent.title}</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-cyan-100/80 pt-2 border-t border-white/10">
                <span className="truncate">{talent.location}</span>
                <span className="font-mono font-bold text-[#5CE1ED]">
                  ${talent.expected_salary}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MODALS */}
      {showProfileBuilder && (
        <ProfileBuilderModal
          lang={lang}
          onClose={() => setShowProfileBuilder(false)}
          onCreated={(newCand) => {
            setActiveCandidateId(newCand.id);
            loadData(newCand.id);
          }}
        />
      )}

      {activeQuizId !== null && candidate && (
        <AssessmentQuizModal
          assessmentId={activeQuizId}
          candidateId={candidate.id}
          lang={lang}
          onClose={() => setActiveQuizId(null)}
          onCompleted={() => {
            loadData(candidate.id);
          }}
        />
      )}
    </div>
  );
};
