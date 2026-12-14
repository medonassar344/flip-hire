import React from 'react';
import {
  Check,
  Play,
  Calendar,
  MapPin,
  Clock,
  DollarSign,
  Briefcase,
  Zap,
  Code2,
  Layers,
  Eye,
  Award,
} from 'lucide-react';
import type { Candidate } from '../types';
import { translations, type Language } from '../i18n';
import { AvatarBadge } from './AvatarBadge';

interface CandidateSnapshotCardProps {
  candidate: Candidate;
  lang: Language;
  blindMode: boolean;
  onInvite: (candidate: Candidate) => void;
  onOpenVideo: (candidate: Candidate) => void;
  onInspectDossier?: (candidate: Candidate) => void;
}

export const CandidateSnapshotCard: React.FC<CandidateSnapshotCardProps> = ({
  candidate,
  lang,
  blindMode,
  onInvite,
  onOpenVideo,
  onInspectDossier,
}) => {
  const t = translations[lang];
  const topSkills = candidate.skills?.slice(0, 4) || [];
  const hasMatchScore = typeof candidate.match_percentage === 'number' && candidate.match_percentage > 0;
  const matchScore = candidate.match_percentage ?? 0;

  const workModeLabel =
    candidate.work_mode === 'remote'
      ? t.remote
      : candidate.work_mode === 'hybrid'
      ? t.hybrid
      : t.onsite;

  return (
    <article
      onClick={() => onInspectDossier?.(candidate)}
      className="group relative cursor-pointer bg-white dark:bg-[#0E1624] rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-[#00A8B5] dark:hover:border-[#00A8B5] p-5 shadow-sm hover:shadow-lg hover:shadow-[#00A8B5]/5 transition-all duration-200 flex flex-col justify-between"
    >
      <div>
        {/* Top Row: Identity & Optional Match Accuracy Ring */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <AvatarBadge
              name={candidate.name}
              avatarUrl={candidate.avatar_url}
              blindMode={blindMode}
              isAvailable={!blindMode && candidate.is_available_immediately}
              maskedLabel={t.maskedBadge}
            />

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white tracking-tight truncate group-hover:text-[#008B97] dark:group-hover:text-[#00C4D6] transition-colors">
                  {blindMode
                    ? `${t.anonymizedLabel} #${candidate.candidate_code}`
                    : candidate.name}
                </h3>

                {candidate.is_top_talent && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF4E8] dark:bg-[#F48220]/15 text-[#D96B0F] dark:text-[#FB923C] border border-[#F48220]/30 shrink-0">
                    <Award className="w-2.5 h-2.5" />
                    {t.topTalentBadge}
                  </span>
                )}
              </div>

              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5 flex items-center gap-1.5 truncate">
                <Briefcase className="w-3.5 h-3.5 text-[#00A8B5] shrink-0" />
                <span className="truncate">{candidate.title}</span>
              </div>

              <div className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500 mt-0.5">
                #{candidate.candidate_code}
              </div>
            </div>
          </div>

          {/* Match Ring: ONLY rendered when active search/filter criteria exist */}
          {hasMatchScore && (
            <div className="flex flex-col items-center shrink-0 animate-fade-in">
              <div className="relative w-12 h-12 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-100 dark:text-slate-800"
                    strokeWidth="3.2"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-[#00A8B5]"
                    strokeDasharray={`${matchScore}, 100`}
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <span className="absolute text-xs font-mono font-bold tabular-nums text-[#0B2D48] dark:text-white">
                  {matchScore}%
                </span>
              </div>
              <span className="text-[9px] font-bold text-[#008B97] dark:text-[#00C4D6] mt-0.5">
                {t.matchBadge}
              </span>
            </div>
          )}
        </div>

        {/* 5-Second Rule Key Metrics Grid */}
        <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800/80 mb-3.5 text-xs">
          <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium">
            <Clock className="w-3.5 h-3.5 text-[#00A8B5] shrink-0" />
            <span className="tabular-nums">
              {candidate.years_of_experience} {t.years}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium min-w-0">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              {candidate.location} • {workModeLabel}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200 font-bold">
            <DollarSign className="w-3.5 h-3.5 text-[#00A8B5] shrink-0" />
            <span className="font-mono tabular-nums">
              ${candidate.expected_salary.toLocaleString()}
              <span className="text-[10px] font-sans font-normal text-slate-500">
                {t.perMonth}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Zap
              className={`w-3.5 h-3.5 shrink-0 ${
                candidate.is_available_immediately
                  ? 'text-[#F48220] fill-[#F48220]'
                  : 'text-slate-400'
              }`}
            />
            <span
              className={
                candidate.is_available_immediately
                  ? 'font-bold text-[#D96B0F] dark:text-[#FB923C]'
                  : 'text-slate-500 dark:text-slate-400 font-medium'
              }
            >
              {candidate.is_available_immediately ? t.immediateBadge : candidate.notice_period}
            </span>
          </div>
        </div>

        {/* Top 4 Skills with Verified Checkmarks */}
        <div className="mb-3.5">
          <div className="flex flex-wrap gap-1.5">
            {topSkills.map((skill) => {
              const isVerified = skill.pivot?.is_verified;
              const score = skill.pivot?.assessment_score;
              return (
                <span
                  key={skill.id}
                  className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg border font-medium ${
                    isVerified
                      ? 'bg-[#E6F8FA] dark:bg-[#00A8B5]/15 border-[#00A8B5]/35 text-[#0B2D48] dark:text-[#5CE1ED] font-bold'
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {isVerified && <Check className="w-3 h-3 text-[#00A8B5] shrink-0 stroke-[2.5]" />}
                  <span>{skill.name}</span>
                  {score && (
                    <span className="text-[10px] font-mono tabular-nums opacity-80">
                      ({score}%)
                    </span>
                  )}
                </span>
              );
            })}
          </div>
        </div>

        {/* Featured Project Strip */}
        {candidate.past_projects && candidate.past_projects.length > 0 && (
          <div className="mb-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-300 font-medium truncate pe-2 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#00A8B5] shrink-0" />
                <span className="truncate">{candidate.past_projects[0].title}</span>
              </span>
              <div className="flex items-center gap-1.5 shrink-0 text-[10px] font-semibold text-slate-400">
                {candidate.past_projects[0].live_url && (
                  <span className="text-[#008B97] dark:text-[#00C4D6]">{t.liveDemoLabel}</span>
                )}
                {candidate.past_projects[0].github_url && <Code2 className="w-3.5 h-3.5" />}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80 gap-2 mt-1"
      >
        <div className="flex items-center gap-1.5">
          {candidate.video_intro_url && (
            <button
              type="button"
              onClick={() => onOpenVideo(candidate)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              title={t.viewVideoIntro}
            >
              <Play className="w-3 h-3 text-[#F48220] fill-[#F48220]" />
              <span>{t.viewVideoIntro}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onInspectDossier?.(candidate)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-[#0B2D48] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.inspectDossier}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onInvite(candidate)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#0B2D48] hover:bg-[#0E3F61] dark:bg-[#00A8B5] dark:hover:bg-[#0094A0] text-white dark:text-slate-950 transition-colors shadow-sm"
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>{t.inviteToInterview}</span>
        </button>
      </div>
    </article>
  );
};
