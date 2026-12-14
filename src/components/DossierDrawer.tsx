import React, { useState } from 'react';
import {
  X,
  CalendarCheck,
  Briefcase,
  MapPin,
  Clock,
  DollarSign,
  CheckCircle2,
  ExternalLink,
  Code2,
  Layers,
  Award,
  Video,
} from 'lucide-react';
import type { Candidate } from '../types';
import { translations, type Language } from '../i18n';
import { AvatarBadge } from './AvatarBadge';

interface DossierDrawerProps {
  candidate: Candidate | null;
  isOpen: boolean;
  onClose: () => void;
  blindMode: boolean;
  lang: Language;
  onInvite: (candidate: Candidate) => void;
}

export const DossierDrawer: React.FC<DossierDrawerProps> = ({
  candidate,
  isOpen,
  onClose,
  blindMode,
  lang,
  onInvite,
}) => {
  const t = translations[lang];
  const [videoFailed, setVideoFailed] = useState(false);

  if (!isOpen || !candidate) return null;

  const isRtl = lang === 'ar';
  const hasMatchScore = typeof candidate.match_percentage === 'number' && candidate.match_percentage > 0;
  const matchPct = candidate.match_percentage ?? 0;

  const workModeLabel =
    candidate.work_mode === 'remote'
      ? t.remote
      : candidate.work_mode === 'hybrid'
      ? t.hybrid
      : t.onsite;

  const verifiedSkillsCount =
    candidate.skills?.filter((s) => s.pivot?.is_verified).length ||
    candidate.candidate_skills?.filter((cs) => cs.is_verified).length ||
    0;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fade-in">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/55 backdrop-blur-xs transition-opacity"
      />

      {/* Slide-out Panel (Logical end-0 side) */}
      <div
        className={`fixed inset-y-0 end-0 max-w-xl w-full bg-white dark:bg-[#0B121F] text-slate-900 dark:text-slate-100 shadow-2xl border-s border-slate-200 dark:border-slate-800 z-10 flex flex-col`}
      >
        {/* Top Bar */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0E1624] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-extrabold text-[#0B2D48] dark:text-[#00C4D6]">
              {t.candidateDossier}
            </span>
            <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              #{candidate.candidate_code}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Header Profile Box */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#0E1624] border border-slate-200 dark:border-slate-800">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <AvatarBadge
                  name={candidate.name}
                  avatarUrl={candidate.avatar_url}
                  blindMode={blindMode}
                  isAvailable={!blindMode && candidate.is_available_immediately}
                  size="lg"
                  maskedLabel={t.maskedBadge}
                />

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                      {blindMode
                        ? `${t.anonymizedLabel} #${candidate.candidate_code}`
                        : candidate.name}
                    </h3>
                    {candidate.is_top_talent && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF4E8] dark:bg-[#F48220]/15 text-[#D96B0F] dark:text-[#FB923C] border border-[#F48220]/30">
                        {t.topTalentBadge}
                      </span>
                    )}
                  </div>

                  <div className="text-sm font-semibold text-[#008B97] dark:text-[#00C4D6] mt-0.5 flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4 shrink-0" />
                    <span>{candidate.title}</span>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {candidate.location} • {workModeLabel}
                    </span>
                  </div>
                </div>
              </div>

              {hasMatchScore && (
                <div className="flex flex-col items-center shrink-0">
                  <div className="relative w-14 h-14 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-slate-200 dark:text-slate-800"
                        strokeWidth="3.2"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-[#00A8B5]"
                        strokeDasharray={`${matchPct}, 100`}
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <span className="absolute text-xs font-mono font-bold tabular-nums">
                      {matchPct}%
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-[#008B97] dark:text-[#00C4D6]">
                    {t.matchBadge}
                  </span>
                </div>
              )}
            </div>

            {/* 3 Summary Pill Cards */}
            <div className="grid grid-cols-3 gap-2.5 mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 text-center">
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 font-medium">{t.technicalFit}</div>
                <div className="text-sm font-extrabold text-[#008B97] dark:text-[#00C4D6] mt-0.5 tabular-nums">
                  {verifiedSkillsCount} / {candidate.skills?.length || 0}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 font-medium">{t.experienceFit}</div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                  {candidate.years_of_experience} {t.years}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 font-medium">{t.availabilityFit}</div>
                <div
                  className={`text-xs font-extrabold mt-1 ${
                    candidate.is_available_immediately
                      ? 'text-[#D96B0F] dark:text-[#FB923C]'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {candidate.is_available_immediately ? t.rapidStart : candidate.notice_period}
                </div>
              </div>
            </div>
          </div>

          {/* Salary & Notice */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0E1624] border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-1.5 font-medium">
                <DollarSign className="w-4 h-4 text-[#00A8B5]" />
                {t.expectedSalary}
              </span>
              <strong className="font-mono tabular-nums text-slate-900 dark:text-white text-sm">
                ${candidate.expected_salary.toLocaleString()}
              </strong>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0E1624] border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-1.5 font-medium">
                <Clock className="w-4 h-4 text-[#F48220]" />
                {t.noticePeriod}
              </span>
              <strong className="text-slate-900 dark:text-white">
                {candidate.is_available_immediately ? t.immediateBadge : candidate.notice_period}
              </strong>
            </div>
          </div>

          {/* Executive Bio */}
          {candidate.bio && (
            <div className="p-4 rounded-xl bg-white dark:bg-[#0E1624] border border-slate-200 dark:border-slate-800">
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#00A8B5]" />
                <span>{t.executiveSummary}</span>
              </h4>
              <p
                className={`text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed ${
                  isRtl ? 'text-start' : ''
                }`}
                dir="auto"
              >
                {candidate.bio}
              </p>
            </div>
          )}

          {/* 30-Second Video Pitch */}
          {candidate.video_intro_url && (
            <div className="p-4 rounded-xl bg-white dark:bg-[#0E1624] border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <Video className="w-4 h-4 text-[#F48220]" />
                  <span>{t.videoPitchTitle}</span>
                </h4>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  30s MP4
                </span>
              </div>

              {!videoFailed ? (
                <div className="aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <video
                    src={candidate.video_intro_url}
                    controls
                    onError={() => setVideoFailed(true)}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                  <p className="font-semibold text-slate-800 dark:text-white">{t.videoOfflineNote}</p>
                  <p dir="auto" className="italic">"{candidate.bio}"</p>
                </div>
              )}
            </div>
          )}

          {/* Verified Technical Stack */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#00A8B5]" />
              <span>{t.verifiedCompetencies}</span>
            </h4>
            <div className="flex flex-wrap gap-2">
              {candidate.skills?.map((skill) => {
                const isVerified = skill.pivot?.is_verified;
                const score = skill.pivot?.assessment_score;
                return (
                  <div
                    key={skill.id}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs border font-semibold ${
                      isVerified
                        ? 'bg-[#E6F8FA] dark:bg-[#00A8B5]/15 text-[#0B2D48] dark:text-[#5CE1ED] border-[#00A8B5]/40'
                        : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {isVerified && <CheckCircle2 className="w-3.5 h-3.5 text-[#00A8B5]" />}
                    <span>{skill.name}</span>
                    {score && (
                      <span className="text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-950/60">
                        {score}%
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Past Production Projects */}
          {candidate.past_projects && candidate.past_projects.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-[#00A8B5]" />
                <span>{t.projectArchitecture}</span>
              </h4>
              <div className="space-y-2.5">
                {candidate.past_projects.map((proj, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-[#0E1624] border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 dark:text-white text-sm">
                        {proj.title}
                      </span>
                      <div className="flex items-center gap-3 shrink-0">
                        {proj.live_url && (
                          <a
                            href={proj.live_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#008B97] dark:text-[#00C4D6] hover:underline flex items-center gap-1 font-semibold"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> {t.liveDemoLabel}
                          </a>
                        )}
                        {proj.github_url && (
                          <a
                            href={proj.github_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 font-semibold"
                          >
                            <Code2 className="w-3.5 h-3.5" /> {t.repoLabel}
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed" dir="auto">
                      {proj.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {proj.tech_stack.map((tech, tidx) => (
                        <span
                          key={tidx}
                          className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="p-4 px-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E1624] flex items-center justify-between gap-3">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
            {t.directInviteHelper}
          </span>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            >
              {t.closeDossier}
            </button>
            <button
              type="button"
              onClick={() => {
                onInvite(candidate);
                onClose();
              }}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0B2D48] hover:bg-[#0E3F61] dark:bg-[#00A8B5] dark:hover:bg-[#0094A0] text-white dark:text-slate-950 transition-colors shadow-sm"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{t.inviteToInterview}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
