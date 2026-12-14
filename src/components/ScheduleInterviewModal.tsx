import React, { useState, useEffect } from 'react';
import {
  X,
  CalendarCheck,
  Video,
  Building,
  Check,
  Send,
  Clock,
} from 'lucide-react';
import type { Candidate, InterviewSlot } from '../types';
import { translations, type Language } from '../i18n';
import { api } from '../api';
import { getSettings } from '../services/demoEngine';
import { AvatarBadge } from './AvatarBadge';
import { useToast } from './ToastProvider';

interface ScheduleInterviewModalProps {
  candidate: Candidate | null;
  lang: Language;
  onClose: () => void;
  onSuccess: () => void;
}

export const ScheduleInterviewModal: React.FC<ScheduleInterviewModalProps> = ({
  candidate,
  lang,
  onClose,
  onSuccess,
}) => {
  const t = translations[lang];
  const { showToast } = useToast();
  const settings = getSettings();

  const [interviewMode, setInterviewMode] = useState<'online' | 'office'>('online');
  const [meetingLocation, setMeetingLocation] = useState(settings.defaultMeetingLink);
  const [employerName, setEmployerName] = useState(settings.companyName);
  const [employerEmail, setEmployerEmail] = useState(settings.recruiterEmail);
  const [jobTitle, setJobTitle] = useState(candidate?.title || '');
  const [notes, setNotes] = useState(
    lang === 'ar'
      ? 'دعوة مباشرة لمقابلة تقنية ومراجعة المشاريع عبر منظومة إنجاز.'
      : 'Direct technical interview invitation to discuss role architecture and past projects.'
  );
  const [availableSlots, setAvailableSlots] = useState<InterviewSlot[]>([]);
  const [selectedSlotIds, setSelectedSlotIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (candidate) {
      setJobTitle(candidate.title);
      api.getSlotPresets()
        .then((slots) => {
          setAvailableSlots(slots);
          if (slots.length > 0) {
            setSelectedSlotIds(slots.slice(0, 3).map((s) => s.id));
          }
        })
        .catch(() => {
          const fallback: InterviewSlot[] = [
            { id: 's1', date: '2026-12-16', time: '11:00 AM (GMT+2)', label: '2026-12-16 • 11:00 AM' },
            { id: 's2', date: '2026-12-17', time: '02:30 PM (GMT+2)', label: '2026-12-17 • 02:30 PM' },
            { id: 's3', date: '2026-12-18', time: '05:00 PM (GMT+2)', label: '2026-12-18 • 05:00 PM' },
          ];
          setAvailableSlots(fallback);
          setSelectedSlotIds(['s1', 's2']);
        });
    }
  }, [candidate]);

  if (!candidate) return null;

  const toggleSlot = (id: string) => {
    setSelectedSlotIds((prev) =>
      prev.includes(id) ? prev.filter((sId) => sId !== id) : [...prev, id]
    );
  };

  const handleDispatch = async () => {
    if (selectedSlotIds.length === 0) {
      showToast(
        lang === 'ar' ? 'اختر موعداً واحداً على الأقل' : 'Select at least one slot',
        undefined,
        'warning'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const chosenSlots = availableSlots.filter((s) => selectedSlotIds.includes(s.id));

      await api.createInterviewInvite({
        candidate_id: candidate.id,
        employer_name: employerName,
        employer_email: employerEmail,
        job_title: jobTitle,
        interview_mode: interviewMode,
        location_or_link: meetingLocation,
        notes,
        proposed_slots: chosenSlots,
      });

      const titleText = lang === 'ar' ? 'تم إرسال دعوة المقابلة' : 'Interview Invitation Sent';
      const bodyText =
        lang === 'ar'
          ? `أُرسلت الدعوة إلى ${candidate.name} مع ${chosenSlots.length} مواعيد مقترحة. يمكنك مراجعتها الآن في بوابة المرشح!`
          : `Sent to ${candidate.name} with ${chosenSlots.length} slot(s). Switch to Candidate Portal to confirm!`;

      showToast(titleText, bodyText, 'success');

      if (window.desktopAPI?.sendNotification && settings.enableDesktopNotifications) {
        window.desktopAPI.sendNotification({ title: titleText, body: bodyText });
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      showToast(
        lang === 'ar' ? 'تعذر إرسال الدعوة' : 'Failed to send invite',
        err?.response?.data?.message || err.message,
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-xl bg-white dark:bg-[#0E1624] text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 end-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-[#E6F8FA] dark:bg-[#00A8B5]/15 text-[#00A8B5] flex items-center justify-center shrink-0">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              {t.scheduleModalTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.scheduleModalDesc}
            </p>
          </div>
        </div>

        {/* Target Candidate Banner */}
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 my-4 text-xs">
          <div className="flex items-center gap-3">
            <AvatarBadge name={candidate.name} avatarUrl={candidate.avatar_url} size="sm" />
            <div>
              <div className="font-bold text-slate-900 dark:text-white">{candidate.name}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {candidate.title} • #{candidate.candidate_code}
              </div>
            </div>
          </div>

          {typeof candidate.match_percentage === 'number' && candidate.match_percentage > 0 && (
            <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-[#E6F8FA] dark:bg-[#00A8B5]/15 text-[#0B2D48] dark:text-[#5CE1ED]">
              {candidate.match_percentage}% {t.matchBadge}
            </span>
          )}
        </div>

        {/* Form */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                {t.employerName}
              </label>
              <input
                type="text"
                value={employerName}
                onChange={(e) => setEmployerName(e.target.value)}
                className="w-full text-xs px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#00A8B5]"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                {t.employerEmail}
              </label>
              <input
                type="email"
                value={employerEmail}
                onChange={(e) => setEmployerEmail(e.target.value)}
                className="w-full text-xs px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono focus:outline-none focus:border-[#00A8B5]"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                {t.jobTitleInvite}
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full text-xs px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#00A8B5]"
              />
            </div>
          </div>

          {/* Mode Toggle */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              {t.interviewMode}
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setInterviewMode('online');
                  setMeetingLocation(settings.defaultMeetingLink);
                }}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  interviewMode === 'online'
                    ? 'bg-[#0B2D48] dark:bg-[#00A8B5] text-white dark:text-slate-950 border-[#0B2D48] dark:border-[#00A8B5]'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Video className="w-4 h-4" />
                <span>{t.onlineMeeting}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setInterviewMode('office');
                  setMeetingLocation(settings.officeAddress);
                }}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  interviewMode === 'office'
                    ? 'bg-[#0B2D48] dark:bg-[#00A8B5] text-white dark:text-slate-950 border-[#0B2D48] dark:border-[#00A8B5]'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Building className="w-4 h-4" />
                <span>{t.officeMeeting}</span>
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              {t.meetingLinkOrLocation}
            </label>
            <input
              type="text"
              placeholder={t.meetingLinkPlaceholder}
              value={meetingLocation}
              onChange={(e) => setMeetingLocation(e.target.value)}
              className="w-full text-xs px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#00A8B5]"
            />
          </div>

          {/* Preset Slots */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {t.proposedSlots}
              </label>
              <span className="text-[11px] font-bold text-[#008B97] dark:text-[#00C4D6]">
                {selectedSlotIds.length} {t.slotsSelectedCount}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
              {t.proposedSlotsHint}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pe-1">
              {availableSlots.map((slot) => {
                const isSelected = selectedSlotIds.includes(slot.id);
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => toggleSlot(slot.id)}
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-start text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-[#E6F8FA] dark:bg-[#00A8B5]/20 border-[#00A8B5] text-[#0B2D48] dark:text-white'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-[#00A8B5]/50'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Clock className="w-3.5 h-3.5 text-[#00A8B5] shrink-0" />
                      <span className="truncate font-mono text-[11px]">
                        {slot.label || `${slot.date} ${slot.time}`}
                      </span>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[#00A8B5] shrink-0 ms-1" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              {t.agendaNotes}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#00A8B5] leading-relaxed"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 pt-5 border-t border-slate-100 dark:border-slate-800 mt-5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleDispatch}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0B2D48] hover:bg-[#0E3F61] dark:bg-[#00A8B5] dark:hover:bg-[#0094A0] text-white dark:text-slate-950 transition-colors shadow-sm disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{isSubmitting ? t.dispatching : t.dispatchInvitation}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
