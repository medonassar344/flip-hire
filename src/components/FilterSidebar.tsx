import React from 'react';
import {
  RotateCcw,
  SlidersHorizontal,
  MapPin,
  Clock,
} from 'lucide-react';
import type { LastActiveFilter, SearchFilters, Skill } from '../types';
import { translations, type Language } from '../i18n';

interface FilterSidebarProps {
  filters: SearchFilters;
  setFilters: React.Dispatch<React.SetStateAction<SearchFilters>>;
  skillsList: Skill[];
  lang: Language;
  onReset: () => void;
}

const LOCATION_OPTIONS = [
  { value: '', labelEn: 'All Locations', labelAr: 'كل المدن' },
  { value: 'Cairo', labelEn: 'Cairo, Egypt', labelAr: 'القاهرة' },
  { value: 'Alexandria', labelEn: 'Alexandria, Egypt', labelAr: 'الإسكندرية' },
  { value: 'Riyadh', labelEn: 'Riyadh, KSA', labelAr: 'الرياض' },
  { value: 'Dubai', labelEn: 'Dubai, UAE', labelAr: 'دبي' },
  { value: 'Amman', labelEn: 'Amman, Jordan', labelAr: 'عمّان' },
  { value: 'London', labelEn: 'London, UK', labelAr: 'لندن' },
];

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  filters,
  setFilters,
  skillsList,
  lang,
  onReset,
}) => {
  const t = translations[lang];
  const isAr = lang === 'ar';

  const toggleSkill = (skillName: string) => {
    setFilters((prev) => {
      const exists = prev.skills.includes(skillName);
      return {
        ...prev,
        skills: exists
          ? prev.skills.filter((s) => s !== skillName)
          : [...prev.skills, skillName],
      };
    });
  };

  return (
    <aside className="w-full lg:w-72 shrink-0 bg-white dark:bg-[#0E1624] rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#00A8B5]" />
          <span className="text-xs font-extrabold uppercase tracking-wide text-slate-900 dark:text-white">
            {t.filters}
          </span>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#0B2D48] dark:hover:text-[#00C4D6] transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{t.clearFilters}</span>
        </button>
      </div>

      {/* 1. Immediate Availability Toggle */}
      <div className="p-3.5 rounded-xl bg-[#FFF8F1] dark:bg-[#F48220]/10 border border-[#F48220]/25">
        <label className="flex items-center justify-between cursor-pointer gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                filters.immediate_only ? 'bg-[#F48220] animate-pulse' : 'bg-slate-300 dark:bg-slate-600'
              }`}
            />
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-white block">
                {t.immediateOnly}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {t.immediateOnlySub}
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={filters.immediate_only}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, immediate_only: e.target.checked }))
            }
            className="w-4 h-4 rounded accent-[#F48220] cursor-pointer shrink-0"
          />
        </label>
      </div>

      {/* 2. Skills Multi-Select */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
            {t.skills} ({filters.skills.length})
          </label>
          {filters.skills.length > 0 && (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, skills: [] }))}
              className="text-[11px] font-bold text-[#008B97] dark:text-[#00C4D6] hover:underline"
            >
              {t.clearSkills}
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto pe-1">
          {skillsList.map((skill) => {
            const isSelected = filters.skills.includes(skill.name);
            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => toggleSkill(skill.name)}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-all ${
                  isSelected
                    ? 'bg-[#0B2D48] dark:bg-[#00A8B5] text-white dark:text-slate-950 border-[#0B2D48] dark:border-[#00A8B5] shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700/80 hover:border-[#00A8B5]'
                }`}
              >
                {skill.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Experience Threshold Slider */}
      <div>
        <div className="flex items-center justify-between text-xs font-bold mb-2">
          <span className="text-slate-700 dark:text-slate-300">{t.experienceYears}</span>
          <span className="text-[#008B97] dark:text-[#00C4D6] tabular-nums">
            {filters.min_experience ? `≥ ${filters.min_experience} ${t.years}` : t.anyExp}
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="10"
          step="1"
          value={filters.min_experience || 0}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              min_experience: parseInt(e.target.value, 10) || undefined,
            }))
          }
          className="w-full accent-[#00A8B5] cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
        />
        <div className="flex justify-between text-[10px] font-mono tabular-nums text-slate-400 mt-1">
          <span>0{t.yearsShort}</span>
          <span>5{t.yearsShort}</span>
          <span>10{t.yearsShort}+</span>
        </div>
      </div>

      {/* 4. Location Selector */}
      <div>
        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-2">
          <MapPin className="w-3.5 h-3.5 text-[#00A8B5]" />
          <span>{t.location}</span>
        </label>
        <select
          value={filters.location || ''}
          onChange={(e) => setFilters((prev) => ({ ...prev, location: e.target.value }))}
          className="w-full text-xs font-semibold px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#00A8B5]"
        >
          {LOCATION_OPTIONS.map((loc) => (
            <option key={loc.value} value={loc.value}>
              {isAr ? loc.labelAr : loc.labelEn}
            </option>
          ))}
        </select>
      </div>

      {/* 5. Work Mode */}
      <div>
        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
          {t.workMode}
        </label>
        <div className="grid grid-cols-2 gap-1.5 text-xs">
          {['all', 'remote', 'hybrid', 'onsite'].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, work_mode: mode }))}
              className={`py-1.5 px-2.5 rounded-xl border font-semibold text-center transition-all ${
                filters.work_mode === mode
                  ? 'bg-[#0B2D48] dark:bg-[#00A8B5] text-white dark:text-slate-950 border-[#0B2D48] dark:border-[#00A8B5]'
                  : 'bg-slate-50 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#00A8B5]'
              }`}
            >
              {mode === 'all'
                ? t.allModes
                : mode === 'remote'
                ? t.remote
                : mode === 'hybrid'
                ? t.hybrid
                : t.onsite}
            </button>
          ))}
        </div>
      </div>

      {/* 6. Expected Salary Cap */}
      <div>
        <div className="flex items-center justify-between text-xs font-bold mb-2">
          <span className="text-slate-700 dark:text-slate-300">{t.salaryRange}</span>
          <span className="text-[#008B97] dark:text-[#00C4D6] font-mono tabular-nums">
            {filters.max_salary && filters.max_salary < 10000
              ? `$${filters.max_salary.toLocaleString()}`
              : t.noSalaryLimit}
          </span>
        </div>
        <input
          type="range"
          min="2000"
          max="10000"
          step="500"
          value={filters.max_salary || 10000}
          onChange={(e) => {
            const val = parseInt(e.target.value, 10);
            setFilters((prev) => ({
              ...prev,
              max_salary: val < 10000 ? val : undefined,
            }));
          }}
          className="w-full accent-[#00A8B5] cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
        />
        <div className="flex justify-between text-[10px] font-mono tabular-nums text-slate-400 mt-1">
          <span>$2,000</span>
          <span>$6,000</span>
          <span>$10,000+</span>
        </div>
      </div>

      {/* 7. Last Active Timestamp Filter */}
      <div>
        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-2">
          <Clock className="w-3.5 h-3.5 text-[#00A8B5]" />
          <span>{t.lastActive}</span>
        </label>
        <div className="grid grid-cols-3 gap-1.5 text-[11px]">
          {(
            [
              { value: 'any', label: t.activeAny },
              { value: 'today', label: t.activeToday },
              { value: 'week', label: t.activeWeek },
            ] as { value: LastActiveFilter; label: string }[]
          ).map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, last_active: item.value }))}
              className={`py-1.5 px-2 rounded-lg border font-semibold text-center transition-colors ${
                (filters.last_active || 'any') === item.value
                  ? 'bg-[#0B2D48] dark:bg-[#00A8B5] text-white dark:text-slate-950 border-[#0B2D48] dark:border-[#00A8B5]'
                  : 'bg-slate-50 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
};
