import React, { useState } from 'react';
import { X, Video } from 'lucide-react';
import type { Candidate } from '../types';
import { translations, type Language } from '../i18n';
import { AvatarBadge } from './AvatarBadge';

interface VideoModalProps {
  candidate: Candidate | null;
  lang?: Language;
  onClose: () => void;
}

export const VideoModal: React.FC<VideoModalProps> = ({ candidate, lang = 'ar', onClose }) => {
  const [videoError, setVideoError] = useState(false);

  if (!candidate || !candidate.video_intro_url) return null;
  const t = translations[lang];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-slate-950 rounded-2xl overflow-hidden shadow-2xl border border-slate-800">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 end-3.5 z-10 p-2 rounded-xl bg-slate-900/80 text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Video Stream or Clean Fallback */}
        <div className="relative aspect-video bg-black flex items-center justify-center">
          {!videoError ? (
            <video
              src={candidate.video_intro_url}
              controls
              autoPlay
              onError={() => setVideoError(true)}
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="p-8 text-center text-slate-300 space-y-3 max-w-md">
              <Video className="w-10 h-10 text-[#00A8B5] mx-auto" />
              <p className="text-sm font-bold text-white">{t.videoOfflineNote}</p>
              <p className="text-xs text-slate-400 leading-relaxed" dir="auto">
                "{candidate.bio}"
              </p>
            </div>
          )}
        </div>

        {/* Footer Info */}
        <div className="p-4 bg-white dark:bg-[#0E1624] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <AvatarBadge name={candidate.name} avatarUrl={candidate.avatar_url} size="sm" />
            <div className="min-w-0">
              <div className="font-bold text-slate-900 dark:text-white text-sm truncate">
                {candidate.name}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {candidate.title} • {candidate.location}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF4E8] dark:bg-[#F48220]/15 text-[#D96B0F] dark:text-[#FB923C] border border-[#F48220]/30 text-xs font-bold shrink-0">
            <Video className="w-3.5 h-3.5" />
            <span>{t.viewVideoIntro}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
