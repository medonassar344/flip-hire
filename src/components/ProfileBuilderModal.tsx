import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  Video,
  Upload,
} from 'lucide-react';
import { translations, type Language } from '../i18n';
import { api } from '../api';
import { getSettings } from '../services/demoEngine';
import { useToast } from './ToastProvider';

interface ProfileBuilderModalProps {
  lang: Language;
  onClose: () => void;
  onCreated: (candidate: any) => void;
}

export const ProfileBuilderModal: React.FC<ProfileBuilderModalProps> = ({
  lang,
  onClose,
  onCreated,
}) => {
  const t = translations[lang];
  const { showToast } = useToast();
  const isAr = lang === 'ar';

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('Cairo, Egypt');
  const [workMode, setWorkMode] = useState<'remote' | 'hybrid' | 'onsite'>('remote');
  const [bio, setBio] = useState('');
  const [experience, setExperience] = useState(3);
  const [expectedSalary, setExpectedSalary] = useState(3500);
  const [noticePeriod, setNoticePeriod] = useState('Immediate');
  const [isAvailableImmediately, setIsAvailableImmediately] = useState(true);
  const [videoIntroUrl, setVideoIntroUrl] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');

  // Skills
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState<string[]>(['Flutter', 'React', 'TypeScript']);

  // Past Projects
  const [projects, setProjects] = useState<
    { title: string; description: string; tech_stack: string[]; live_url: string; github_url: string }[]
  >([
    {
      title: 'Enterprise FinTech Mobile App',
      description: 'Cross-platform app with biometric security and offline ledger sync.',
      tech_stack: ['Flutter', 'BLoC', 'GraphQL'],
      live_url: 'https://github.com/flutter/samples',
      github_url: 'https://github.com/flutter/samples',
    },
  ]);

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (s: string) => {
    setSkills(skills.filter((item) => item !== s));
  };

  const addProject = () => {
    setProjects([
      ...projects,
      {
        title: '',
        description: '',
        tech_stack: ['React', 'TypeScript'],
        live_url: '',
        github_url: '',
      },
    ]);
  };

  const updateProject = (index: number, field: string, value: any) => {
    const updated = [...projects];
    updated[index] = { ...updated[index], [field]: value };
    setProjects(updated);
  };

  const removeProject = (index: number) => {
    setProjects(projects.filter((_, i) => i !== index));
  };

  const handleVideoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    setVideoIntroUrl(blobUrl);
    setUploadedFileName(file.name);
    showToast(
      isAr ? 'تم إرفاق الفيديو بنجاح' : 'Video Attached',
      file.name,
      'success'
    );
  };

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim() || !title.trim()) {
      showToast(
        isAr ? 'بيانات مطلوبة' : 'Required Fields Missing',
        isAr
          ? 'يرجى إدخال الاسم، البريد الإلكتروني، والمسمى الوظيفي في الخطوة الأولى.'
          : 'Please fill in Name, Email, and Job Title in Step 1.',
        'warning'
      );
      setStep(1);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        title: title.trim(),
        bio: bio.trim(),
        years_of_experience: experience,
        location,
        work_mode: workMode,
        expected_salary: expectedSalary,
        currency: 'USD',
        notice_period: noticePeriod,
        is_available_immediately: isAvailableImmediately,
        video_intro_url:
          videoIntroUrl ||
          'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        skills: skills.map((s) => ({ name: s, years: 2 })),
        past_projects: projects.filter((p) => p.title.trim()),
      };

      const newCandidate = await api.createCandidate(payload);

      const notifTitle = isAr ? 'تم نشر الملف التفاعلي بنجاح' : 'Profile Published!';
      const notifBody = isAr
        ? `ملف ${name} جاهز الآن ويظهر في بوابة التوظيف برمز #${newCandidate.candidate_code}.`
        : `${name} (#${newCandidate.candidate_code}) is now live in the Employer Directory.`;

      showToast(notifTitle, notifBody, 'success');

      if (window.desktopAPI?.sendNotification && getSettings().enableDesktopNotifications) {
        window.desktopAPI.sendNotification({ title: notifTitle, body: notifBody });
      }

      onCreated(newCandidate);
      onClose();
    } catch (err: any) {
      showToast(
        isAr ? 'تعذر حفظ الملف' : 'Failed to publish profile',
        err?.response?.data?.message || err.message,
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const stepTabs = [
    { id: 1, label: `1. ${t.step1}` },
    { id: 2, label: `2. ${t.step2}` },
    { id: 3, label: `3. ${t.step3}` },
    { id: 4, label: `4. ${t.step4}` },
  ];

  const NextArrow = isAr ? ChevronLeft : ChevronRight;
  const PrevArrow = isAr ? ChevronRight : ChevronLeft;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#0E1624] text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 end-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            {t.profileBuilder}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t.profileBuilderDesc}
          </p>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-6 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
          {stepTabs.map((st) => {
            const isActive = step === st.id;
            const isDone = step > st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setStep(st.id)}
                className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-white dark:bg-[#00A8B5] text-[#0B2D48] dark:text-slate-950 shadow-xs'
                    : isDone
                    ? 'text-[#008B97] dark:text-[#00C4D6]'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  {t.fullName} *
                </label>
                <input
                  type="text"
                  placeholder={isAr ? 'مثال: سيف الدين مصطفى' : 'e.g. Seif El-Din Mostafa'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#00A8B5]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  {t.jobTitle} *
                </label>
                <input
                  type="text"
                  placeholder={isAr ? 'مثال: مهندس واجهات أمامية React' : 'e.g. Senior React Developer'}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#00A8B5]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  {t.email} *
                </label>
                <input
                  type="email"
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#00A8B5]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  {t.phone}
                </label>
                <input
                  type="tel"
                  placeholder="+20 100 ..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#00A8B5]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  {t.location}
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#00A8B5]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  {t.workMode}
                </label>
                <select
                  value={workMode}
                  onChange={(e) => setWorkMode(e.target.value as any)}
                  className="w-full text-xs px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#00A8B5]"
                >
                  <option value="remote">{t.remote}</option>
                  <option value="hybrid">{t.hybrid}</option>
                  <option value="onsite">{t.onsite}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                {t.bio}
              </label>
              <textarea
                rows={3}
                placeholder={isAr ? 'اكتب نبذة مركزة عن خبراتك وإنجازاتك التقنية...' : 'Concise summary of architectural achievements...'}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#00A8B5] leading-relaxed"
              />
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-1.5 text-xs font-bold">
                <span className="text-slate-700 dark:text-slate-300">{t.experienceYears}</span>
                <span className="text-[#008B97] dark:text-[#00C4D6]">
                  {experience} {t.years}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                value={experience}
                onChange={(e) => setExperience(parseInt(e.target.value, 10))}
                className="w-full accent-[#00A8B5] cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                {t.skills}
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  placeholder={t.addSkillPlaceholder}
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                  className="flex-1 text-xs px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#00A8B5]"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#0B2D48] dark:bg-[#00A8B5] text-white dark:text-slate-950 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {skills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
                  >
                    <span>{s}</span>
                    <button
                      type="button"
                      onClick={() => removeSkill(s)}
                      className="hover:text-rose-500 text-slate-400"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {t.projectsTitle}
              </label>
              <button
                type="button"
                onClick={addProject}
                className="flex items-center gap-1 text-xs font-bold text-[#008B97] dark:text-[#00C4D6] hover:underline"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.addProject}</span>
              </button>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pe-1">
              {projects.map((proj, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5 relative"
                >
                  {projects.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeProject(idx)}
                      className="absolute top-3 end-3 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  <input
                    type="text"
                    placeholder={t.projectTitle}
                    value={proj.title}
                    onChange={(e) => updateProject(idx, 'title', e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl bg-white dark:bg-[#0E1624] border border-slate-200 dark:border-slate-700 font-bold"
                  />

                  <textarea
                    rows={2}
                    placeholder={t.projectDesc}
                    value={proj.description}
                    onChange={(e) => updateProject(idx, 'description', e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl bg-white dark:bg-[#0E1624] border border-slate-200 dark:border-slate-700"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="url"
                      placeholder={t.liveUrl}
                      value={proj.live_url}
                      onChange={(e) => updateProject(idx, 'live_url', e.target.value)}
                      className="text-xs px-3 py-2 rounded-xl bg-white dark:bg-[#0E1624] border border-slate-200 dark:border-slate-700"
                    />
                    <input
                      type="url"
                      placeholder={t.githubUrl}
                      value={proj.github_url}
                      onChange={(e) => updateProject(idx, 'github_url', e.target.value)}
                      className="text-xs px-3 py-2 rounded-xl bg-white dark:bg-[#0E1624] border border-slate-200 dark:border-slate-700"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  {t.expectedSalary} (USD)
                </label>
                <input
                  type="number"
                  step="200"
                  value={expectedSalary}
                  onChange={(e) => setExpectedSalary(parseInt(e.target.value, 10) || 0)}
                  className="w-full text-xs px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  {t.noticePeriod}
                </label>
                <select
                  value={noticePeriod}
                  onChange={(e) => setNoticePeriod(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                >
                  <option value="Immediate">{isAr ? 'متاح فوراً / Immediate' : 'Immediate'}</option>
                  <option value="15 days">{isAr ? 'أسبوعان / 15 Days' : '15 Days'}</option>
                  <option value="1 month">{isAr ? 'شهر / 1 Month' : '1 Month'}</option>
                </select>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FFF8F1] dark:bg-[#F48220]/10 border border-[#F48220]/30">
              <label className="flex items-center justify-between cursor-pointer gap-3">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    {t.instantAvailabilityTitle}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {t.instantAvailabilityDesc}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={isAvailableImmediately}
                  onChange={(e) => setIsAvailableImmediately(e.target.checked)}
                  className="w-4 h-4 accent-[#F48220] rounded cursor-pointer shrink-0"
                />
              </label>
            </div>

            {/* Local 30s Video Upload OR URL */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Video className="w-4 h-4 text-[#F48220]" />
                <span>{t.videoUploadLabel}</span>
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#0B2D48] dark:bg-[#00A8B5] text-white dark:text-slate-950 hover:opacity-90 transition-opacity">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{t.videoUploadBtn}</span>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoFileUpload}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setVideoIntroUrl('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4');
                    setUploadedFileName(isAr ? 'نموذج فيديو تعريفي جاهز' : 'Sample 30s Pitch Selected');
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-[#00A8B5]"
                >
                  {t.videoUseSample}
                </button>

                {uploadedFileName && (
                  <span className="text-[11px] font-bold text-[#008B97] dark:text-[#00C4D6]">
                    ✓ {uploadedFileName}
                  </span>
                )}
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                  {t.videoUrl}
                </label>
                <input
                  type="url"
                  placeholder="https://.../30sec-intro.mp4"
                  value={videoIntroUrl}
                  onChange={(e) => setVideoIntroUrl(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl bg-white dark:bg-[#0E1624] border border-slate-200 dark:border-slate-700 font-mono"
                />
                <p className="text-[11px] text-slate-400 mt-1">{t.videoUrlHint}</p>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-5 border-t border-slate-100 dark:border-slate-800 mt-6">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 transition-colors"
          >
            <PrevArrow className="w-4 h-4" />
            <span>{t.stepPrev}</span>
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              className="flex items-center gap-1 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0B2D48] hover:bg-[#0E3F61] dark:bg-[#00A8B5] dark:hover:bg-[#0094A0] text-white dark:text-slate-950 transition-colors"
            >
              <span>{t.stepNext}</span>
              <NextArrow className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-bold bg-[#00A8B5] hover:bg-[#008B97] text-white transition-colors disabled:opacity-50"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{submitting ? t.publishing : t.saveProfile}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
