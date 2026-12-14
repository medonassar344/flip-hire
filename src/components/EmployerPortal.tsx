import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Search,
  Users,
  ShieldCheck,
  Zap,
  Award,
  EyeOff,
  Sparkles,
  X,
} from 'lucide-react';
import type { Candidate, ParsedQueryCriteria, SearchFilters, Skill } from '../types';
import { translations, type Language } from '../i18n';
import { api } from '../api';
import { CandidateSnapshotCard } from './CandidateSnapshotCard';
import { FilterSidebar } from './FilterSidebar';
import { DossierDrawer } from './DossierDrawer';
import { ScheduleInterviewModal } from './ScheduleInterviewModal';
import { VideoModal } from './VideoModal';

interface EmployerPortalProps {
  lang: Language;
  blindMode: boolean;
  setBlindMode: (b: boolean) => void;
  externalSearchQuery?: string;
  onConsumeExternalQuery?: () => void;
}

export const EmployerPortal: React.FC<EmployerPortalProps> = ({
  lang,
  blindMode,
  setBlindMode,
  externalSearchQuery,
  onConsumeExternalQuery,
}) => {
  const t = translations[lang];
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [skillsList, setSkillsList] = useState<Skill[]>([]);
  const [parsedCriteria, setParsedCriteria] = useState<ParsedQueryCriteria | null>(null);
  const [loading, setLoading] = useState(true);
  const [totalFound, setTotalFound] = useState(0);

  // Modals & Drawers
  const [interviewCandidate, setInterviewCandidate] = useState<Candidate | null>(null);
  const [videoCandidate, setVideoCandidate] = useState<Candidate | null>(null);
  const [dossierCandidate, setDossierCandidate] = useState<Candidate | null>(null);

  // Search Filters
  const [filters, setFilters] = useState<SearchFilters>({
    q: '',
    skills: [],
    min_experience: undefined,
    max_experience: undefined,
    location: '',
    work_mode: 'all',
    min_salary: undefined,
    max_salary: undefined,
    last_active: 'any',
    sort_by: 'match',
    immediate_only: false,
    blind_mode: blindMode,
  });

  useEffect(() => {
    if (externalSearchQuery) {
      setFilters((prev) => ({ ...prev, q: externalSearchQuery }));
      onConsumeExternalQuery?.();
    }
  }, [externalSearchQuery, onConsumeExternalQuery]);

  useEffect(() => {
    setFilters((prev) => ({ ...prev, blind_mode: blindMode }));
  }, [blindMode]);

  useEffect(() => {
    api.getSkills().then(setSkillsList).catch(console.error);
  }, []);

  // Keyboard shortcuts: Cmd/Ctrl+K to focus search, Esc to clear
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape' && document.activeElement === searchInputRef.current && filters.q) {
        setFilters((prev) => ({ ...prev, q: '' }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filters.q]);

  const fetchCandidates = useCallback(() => {
    setLoading(true);
    api.searchCandidates(filters)
      .then((res) => {
        setCandidates(res.data);
        setTotalFound(res.count);
        setParsedCriteria(res.parsed_criteria || null);
      })
      .catch((err) => console.error('Search error:', err))
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchCandidates();
    }, 150);
    return () => clearTimeout(debounce);
  }, [fetchCandidates]);

  const handleInspectCandidate = (candidate: Candidate) => {
    setDossierCandidate(candidate);
    // Record HR view count in backend/demo store without blocking UI
    api.getCandidate(candidate.id, true).catch(() => {});
  };

  const handleResetFilters = () => {
    setFilters({
      q: '',
      skills: [],
      min_experience: undefined,
      max_experience: undefined,
      location: '',
      work_mode: 'all',
      min_salary: undefined,
      max_salary: undefined,
      last_active: 'any',
      sort_by: 'match',
      immediate_only: false,
      blind_mode: blindMode,
    });
  };

  const sampleTokens = [
    {
      label: 'مطور Flutter خبرة 3 سنوات في القاهرة متاح فوراً',
      q: 'مطور Flutter خبرة 3 سنوات في القاهرة متاح فوراً',
    },
    {
      label: 'React developer 2+ years remote',
      q: 'React developer 2+ years remote',
    },
    {
      label: 'Senior Laravel engineer',
      q: 'Senior Laravel engineer',
    },
    {
      label: 'Python AI in Cairo',
      q: 'Python AI in Cairo',
    },
  ];

  // Metrics Calculation
  const immediateCount = candidates.filter((c) => c.is_available_immediately).length;
  const verifiedCount = candidates.filter((c) =>
    c.skills?.some((s) => s.pivot?.is_verified) || c.candidate_skills?.some((cs) => cs.is_verified)
  ).length;

  const hasParsedTokens =
    Boolean(filters.q.trim()) &&
    parsedCriteria &&
    (parsedCriteria.skills.length > 0 ||
      parsedCriteria.min_experience !== null ||
      parsedCriteria.location !== null ||
      parsedCriteria.work_mode !== null ||
      parsedCriteria.immediate_availability);

  return (
    <div className="space-y-5">
      {/* 1. CLEAN ARCHITECTURAL KPI STRIP */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0E1624] border border-slate-200/90 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>{t.kpiTotalPool}</span>
            <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[#0B2D48] dark:text-[#00C4D6]">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
              {totalFound}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {t.kpiTotalPoolSub}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#0E1624] border border-slate-200/90 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>{t.kpiVerified}</span>
            <span className="w-7 h-7 rounded-lg bg-[#E6F8FA] dark:bg-[#00A8B5]/15 flex items-center justify-center text-[#00A8B5]">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-[#008B97] dark:text-[#00C4D6] tabular-nums">
              {verifiedCount}
              <span className="text-sm font-semibold text-slate-400 ms-1">/ {candidates.length}</span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {t.kpiVerifiedSub}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#0E1624] border border-slate-200/90 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>{t.kpiImmediate}</span>
            <span className="w-7 h-7 rounded-lg bg-[#FFF4E8] dark:bg-[#F48220]/15 flex items-center justify-center text-[#F48220]">
              <Zap className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-[#D96B0F] dark:text-[#FB923C] tabular-nums">
              {immediateCount}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {t.kpiImmediateSub}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setBlindMode(!blindMode)}
          className={`p-4 rounded-2xl border shadow-sm text-start transition-all ${
            blindMode
              ? 'bg-[#0B2D48] text-white border-[#0B2D48] dark:bg-[#00A8B5]/15 dark:border-[#00A8B5]'
              : 'bg-white dark:bg-[#0E1624] border-slate-200/90 dark:border-slate-800 hover:border-[#00A8B5]/60'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className={blindMode ? 'text-cyan-200' : 'text-slate-500 dark:text-slate-400'}>
              {t.kpiFairness}
            </span>
            <span
              className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                blindMode
                  ? 'bg-white/15 text-[#F48220]'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2">
            <div
              className={`text-base font-extrabold truncate ${
                blindMode ? 'text-white' : 'text-slate-900 dark:text-white'
              }`}
            >
              {blindMode ? t.kpiFairnessBlind : t.kpiFairnessStandard}
            </div>
            <div
              className={`text-[11px] mt-0.5 ${
                blindMode ? 'text-cyan-200/80' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {t.kpiFairnessSub}
            </div>
          </div>
        </button>
      </section>

      {/* Blind Screening Compliance Banner */}
      {blindMode && (
        <div className="p-3.5 px-4 rounded-2xl bg-[#0B2D48] dark:bg-[#00A8B5]/15 border border-[#0B2D48] dark:border-[#00A8B5]/40 text-white flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <EyeOff className="w-4 h-4 text-[#F48220]" />
            </div>
            <div>
              <div className="text-xs font-extrabold">{t.blindBannerTitle}</div>
              <div className="text-[11px] text-cyan-100/80">{t.blindBannerDesc}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBlindMode(false)}
            className="text-xs font-bold px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition-colors shrink-0"
          >
            {t.blindHiringOff}
          </button>
        </div>
      )}

      {/* 2. SMART NATURAL LANGUAGE SEARCH BAR */}
      <section className="bg-white dark:bg-[#0E1624] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm space-y-3.5">
        <div className="relative flex items-center">
          <Search className="w-5 h-5 text-[#00A8B5] absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder={t.searchPlaceholder}
            value={filters.q}
            onChange={(e) => setFilters((prev) => ({ ...prev, q: e.target.value }))}
            className="w-full text-sm ps-12 pe-24 py-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#00A8B5] focus:ring-2 focus:ring-[#00A8B5]/20 transition-all"
          />
          {filters.q ? (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, q: '' }))}
              className="absolute end-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white bg-slate-200/70 dark:bg-slate-800"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.clearSearch}</span>
            </button>
          ) : (
            <span className="hidden sm:inline-flex absolute end-3.5 top-1/2 -translate-y-1/2 text-[11px] font-mono text-slate-400 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-md bg-white dark:bg-slate-900">
              ⌘K
            </span>
          )}
        </div>

        {/* Live Parsed Semantic Criteria Pills */}
        {hasParsedTokens && parsedCriteria && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5 animate-fade-in">
            <span className="text-[11px] font-bold text-[#008B97] dark:text-[#00C4D6] inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              {t.parsedLabel}
            </span>
            {parsedCriteria.skills.map((s) => (
              <span
                key={s}
                className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E6F8FA] dark:bg-[#00A8B5]/20 text-[#0B2D48] dark:text-[#5CE1ED] border border-[#00A8B5]/30"
              >
                {t.parsedSkill}: {s}
              </span>
            ))}
            {parsedCriteria.min_experience !== null && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                {t.parsedExp}: ≥ {parsedCriteria.min_experience} {t.years}
              </span>
            )}
            {parsedCriteria.location && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                {t.parsedLocation}: {parsedCriteria.location}
              </span>
            )}
            {parsedCriteria.work_mode && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                {t.parsedMode}: {parsedCriteria.work_mode}
              </span>
            )}
            {parsedCriteria.immediate_availability && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFF4E8] dark:bg-[#F48220]/20 text-[#D96B0F] dark:text-[#FB923C] border border-[#F48220]/30">
                ⚡ {t.parsedImmediate}
              </span>
            )}
          </div>
        )}

        {/* Quick Query Suggestions */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            {t.samplePromptsLabel}
          </span>
          {sampleTokens.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, q: item.q }))}
              className={`text-[11px] font-semibold px-3 py-1.5 rounded-xl border transition-all ${
                filters.q === item.q
                  ? 'bg-[#0B2D48] dark:bg-[#00A8B5] text-white dark:text-slate-950 border-[#0B2D48] dark:border-[#00A8B5]'
                  : 'bg-slate-50 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700/80 hover:border-[#00A8B5]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* 3. WORKSPACE PIPELINE (SIDEBAR + CANDIDATES) */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <FilterSidebar
          filters={filters}
          setFilters={setFilters}
          skillsList={skillsList}
          lang={lang}
          onReset={handleResetFilters}
        />

        <div className="flex-1 w-full space-y-4">
          {/* Directory Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800 text-xs">
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-sm text-slate-900 dark:text-white">
                {t.activeCandidatesHeading}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold tabular-nums">
                {totalFound}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-500 dark:text-slate-400 font-semibold">{t.sortBy}:</span>
              <select
                value={filters.sort_by}
                onChange={(e) => setFilters((prev) => ({ ...prev, sort_by: e.target.value as any }))}
                className="bg-white dark:bg-[#0E1624] border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold px-3 py-1.5 rounded-xl focus:outline-none focus:border-[#00A8B5]"
              >
                <option value="match">{t.sortMatch}</option>
                <option value="last_active">{t.sortLastActive}</option>
                <option value="experience">{t.sortExp}</option>
                <option value="salary_asc">{t.sortSalaryAsc}</option>
                <option value="salary_desc">{t.sortSalaryDesc}</option>
              </select>
            </div>
          </div>

          {/* Results Grid */}
          {loading ? (
            <div className="py-20 text-center space-y-3 text-xs text-slate-500">
              <div className="w-8 h-8 border-2 border-[#00A8B5] border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : candidates.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-white dark:bg-[#0E1624] border border-slate-200 dark:border-slate-800 space-y-3">
              <p className="text-sm font-bold text-slate-900 dark:text-white">{t.noCandidates}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.adjustFilters}</p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0B2D48] dark:bg-[#00A8B5] text-white dark:text-slate-950 hover:opacity-90 transition-opacity"
              >
                {t.clearFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {candidates.map((candidate) => (
                <CandidateSnapshotCard
                  key={candidate.id}
                  candidate={candidate}
                  lang={lang}
                  blindMode={blindMode}
                  onInvite={(c) => setInterviewCandidate(c)}
                  onOpenVideo={(c) => setVideoCandidate(c)}
                  onInspectDossier={handleInspectCandidate}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 4. SLIDE-OUT DOSSIER & MODALS */}
      <DossierDrawer
        candidate={dossierCandidate}
        isOpen={Boolean(dossierCandidate)}
        onClose={() => setDossierCandidate(null)}
        blindMode={blindMode}
        lang={lang}
        onInvite={(c) => setInterviewCandidate(c)}
      />

      {interviewCandidate && (
        <ScheduleInterviewModal
          candidate={interviewCandidate}
          lang={lang}
          onClose={() => setInterviewCandidate(null)}
          onSuccess={() => {
            fetchCandidates();
          }}
        />
      )}

      {videoCandidate && (
        <VideoModal
          candidate={videoCandidate}
          lang={lang}
          onClose={() => setVideoCandidate(null)}
        />
      )}
    </div>
  );
};
