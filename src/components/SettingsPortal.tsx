import React, { useState } from 'react';
import {
  Settings,
  Building,
  Clock,
  Trash2,
  Save,
  Database,
  Sliders,
  ShieldCheck,
  Bell,
  RotateCcw,
} from 'lucide-react';
import type { InjazSettings } from '../types';
import { translations, type Language } from '../i18n';
import { getSettings, saveSettings } from '../services/demoEngine';
import { api } from '../api';
import { useToast } from './ToastProvider';

interface SettingsPortalProps {
  lang: Language;
  engineMode: 'backend' | 'demo';
  onSettingsChanged?: (settings: InjazSettings) => void;
}

export const SettingsPortal: React.FC<SettingsPortalProps> = ({
  lang,
  engineMode,
  onSettingsChanged,
}) => {
  const t = translations[lang];
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'general' | 'interviews' | 'matching' | 'desktop'>('general');
  const [settings, setSettings] = useState<InjazSettings>(() => getSettings());
  const [newSlotLabel, setNewSlotLabel] = useState('');
  const [newSlotTime, setNewSlotTime] = useState('');

  const handleSave = () => {
    saveSettings(settings);
    onSettingsChanged?.(settings);

    const title = lang === 'ar' ? 'تم حفظ الإعدادات بنجاح' : 'Settings Saved';
    const desc =
      lang === 'ar'
        ? 'تم تطبيق تفضيلات المؤسسة ومواعيد المقابلات وأوزان الفرز فوراً.'
        : 'Company defaults, interview presets, and matching weights updated.';

    showToast(title, desc, 'success');

    if (window.desktopAPI?.sendNotification && settings.enableDesktopNotifications) {
      window.desktopAPI.sendNotification({ title, body: desc });
    }
  };

  const handleResetDemo = () => {
    api.resetDemo();
    showToast(t.resetDemoConfirmTitle, t.resetDemoConfirmDesc, 'info');
  };

  const addSlot = () => {
    if (newSlotLabel.trim() && newSlotTime.trim()) {
      setSettings((prev) => ({
        ...prev,
        slots: [
          ...prev.slots,
          {
            id: 'slot_' + Date.now(),
            label: newSlotLabel.trim(),
            time: newSlotTime.trim(),
          },
        ],
      }));
      setNewSlotLabel('');
      setNewSlotTime('');
    }
  };

  const removeSlot = (id: string) => {
    setSettings((prev) => ({
      ...prev,
      slots: prev.slots.filter((s) => s.id !== id),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#0E1624] border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#E6F8FA] dark:bg-[#00A8B5]/15 text-[#00A8B5] flex items-center justify-center shrink-0">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
              {t.settingsTitle}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.settingsSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetDemo}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.resetDemoBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0B2D48] hover:bg-[#0E3F61] dark:bg-[#00A8B5] dark:hover:bg-[#0094A0] text-white dark:text-slate-950 transition-colors shadow-sm"
          >
            <Save className="w-4 h-4" />
            <span>{t.saveSettings}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
        {[
          { id: 'general', label: t.tabCompany, icon: Building },
          { id: 'interviews', label: t.tabSlots, icon: Clock },
          { id: 'matching', label: t.tabMatching, icon: Sliders },
          { id: 'desktop', label: t.tabEngine, icon: Database },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${
                active
                  ? 'bg-white dark:bg-[#00A8B5] text-[#0B2D48] dark:text-slate-950 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Company Profile */}
      {activeTab === 'general' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-[#0E1624] border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                {t.companyNameLabel}
              </label>
              <input
                type="text"
                value={settings.companyName}
                onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#00A8B5]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                {t.recruiterNameLabel}
              </label>
              <input
                type="text"
                value={settings.recruiterName}
                onChange={(e) => setSettings({ ...settings, recruiterName: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#00A8B5]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                {t.recruiterEmailLabel}
              </label>
              <input
                type="email"
                value={settings.recruiterEmail}
                onChange={(e) => setSettings({ ...settings, recruiterEmail: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono focus:outline-none focus:border-[#00A8B5]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                {t.defaultMeetingLabel}
              </label>
              <input
                type="url"
                value={settings.defaultMeetingLink}
                onChange={(e) => setSettings({ ...settings, defaultMeetingLink: e.target.value })}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono focus:outline-none focus:border-[#00A8B5]"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              {t.officeAddressLabel}
            </label>
            <input
              type="text"
              value={settings.officeAddress}
              onChange={(e) => setSettings({ ...settings, officeAddress: e.target.value })}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#00A8B5]"
            />
          </div>
        </div>
      )}

      {/* TAB 2: Slots */}
      {activeTab === 'interviews' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-[#0E1624] border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{t.slotsTitle}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.slotsDesc}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {settings.slots.map((s) => (
              <div
                key={s.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{s.label}</div>
                  <div className="text-[11px] font-mono text-[#008B97] dark:text-[#00C4D6] mt-0.5">
                    {s.time}
                  </div>
                </div>
                {settings.slots.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSlot(s.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-3">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              + {t.addSlotTitle}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder={t.slotLabelPlaceholder}
                value={newSlotLabel}
                onChange={(e) => setNewSlotLabel(e.target.value)}
                className="text-xs px-3 py-2.5 rounded-xl bg-white dark:bg-[#0E1624] border border-slate-200 dark:border-slate-700"
              />
              <input
                type="text"
                placeholder={t.slotTimePlaceholder}
                value={newSlotTime}
                onChange={(e) => setNewSlotTime(e.target.value)}
                className="text-xs px-3 py-2.5 rounded-xl bg-white dark:bg-[#0E1624] border border-slate-200 dark:border-slate-700 font-mono"
              />
              <button
                type="button"
                onClick={addSlot}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#0B2D48] dark:bg-[#00A8B5] text-white dark:text-slate-950 hover:opacity-95"
              >
                {t.addSlotBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Matching Weights & Blind Mode */}
      {activeTab === 'matching' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-[#0E1624] border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <div className="flex justify-between text-xs font-bold mb-2">
              <span className="text-slate-700 dark:text-slate-300">{t.skillsWeightLabel}</span>
              <span className="text-[#008B97] dark:text-[#00C4D6] font-mono tabular-nums">
                {settings.skillsWeight}%
              </span>
            </div>
            <input
              type="range"
              min="25"
              max="70"
              step="5"
              value={settings.skillsWeight}
              onChange={(e) =>
                setSettings({ ...settings, skillsWeight: parseInt(e.target.value, 10) })
              }
              className="w-full accent-[#00A8B5] cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold mb-2">
              <span className="text-slate-700 dark:text-slate-300">{t.matchingThresholdLabel}</span>
              <span className="text-[#008B97] dark:text-[#00C4D6] font-mono tabular-nums">
                {settings.minMatchThreshold}%
              </span>
            </div>
            <input
              type="range"
              min="50"
              max="95"
              step="5"
              value={settings.minMatchThreshold}
              onChange={(e) =>
                setSettings({ ...settings, minMatchThreshold: parseInt(e.target.value, 10) })
              }
              className="w-full accent-[#00A8B5] cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
            />
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <label className="flex items-center justify-between cursor-pointer gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#00A8B5]" />
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {t.enforceBlindLabel}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {t.enforceBlindDesc}
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.enforceBlindDefault}
                onChange={(e) =>
                  setSettings({ ...settings, enforceBlindDefault: e.target.checked })
                }
                className="w-4 h-4 rounded accent-[#00A8B5] cursor-pointer shrink-0"
              />
            </label>
          </div>
        </div>
      )}

      {/* TAB 4: Architecture & Notifications */}
      {activeTab === 'desktop' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-[#0E1624] border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {t.architectureHeading}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.architectureDesc}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-slate-500 text-[11px] font-semibold">Active Runtime</span>
              <div className="text-slate-900 dark:text-white font-extrabold text-sm">
                {engineMode === 'backend' ? t.modeDesktop : t.modeWebDemo}
              </div>
              <div className="text-[#008B97] dark:text-[#00C4D6] text-[11px] font-semibold">
                {engineMode === 'backend'
                  ? 'PHP 8.2 • Laravel 12 • SQLite3'
                  : 'React 19 • LocalStorage Persistence Engine'}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-slate-500 text-[11px] font-semibold">Desktop Wrapper</span>
              <div className="text-slate-900 dark:text-white font-extrabold text-sm">
                Electron + Native System Tray & IPC
              </div>
              <div className="text-[#D96B0F] dark:text-[#FB923C] text-[11px] font-semibold">
                Zero Cloud Lock-in • Offline Capable
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-[#F48220] shrink-0" />
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  {t.desktopNotifLabel}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.desktopNotifDesc}
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.enableDesktopNotifications}
              onChange={(e) =>
                setSettings({ ...settings, enableDesktopNotifications: e.target.checked })
              }
              className="w-4 h-4 rounded accent-[#00A8B5] cursor-pointer shrink-0"
            />
          </div>
        </div>
      )}
    </div>
  );
};
