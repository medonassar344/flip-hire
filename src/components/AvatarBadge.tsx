import React, { useState } from 'react';
import { Shield } from 'lucide-react';

interface AvatarBadgeProps {
  name: string;
  avatarUrl?: string | null;
  blindMode?: boolean;
  isAvailable?: boolean;
  size?: 'sm' | 'md' | 'lg';
  maskedLabel?: string;
}

export const AvatarBadge: React.FC<AvatarBadgeProps> = ({
  name,
  avatarUrl,
  blindMode = false,
  isAvailable = false,
  size = 'md',
  maskedLabel = 'Masked',
}) => {
  const [imgError, setImgError] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-9 h-9 rounded-lg text-xs'
      : size === 'lg'
      ? 'w-16 h-16 rounded-2xl text-xl'
      : 'w-12 h-12 rounded-xl text-sm';

  if (blindMode) {
    return (
      <div
        className={`${dims} shrink-0 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-[#0B2D48] dark:text-[#00A8B5]`}
        title={maskedLabel}
      >
        <Shield className={size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} />
        {size !== 'sm' && (
          <span className="text-[8px] font-bold mt-0.5 uppercase tracking-tight text-slate-500 dark:text-slate-400">
            {maskedLabel}
          </span>
        )}
      </div>
    );
  }

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <div className="relative shrink-0">
      {avatarUrl && !imgError ? (
        <img
          src={avatarUrl}
          alt={name}
          onError={() => setImgError(true)}
          className={`${dims} object-cover border border-slate-200 dark:border-slate-700 shadow-sm`}
        />
      ) : (
        <div
          className={`${dims} bg-gradient-to-br from-[#0B2D48] to-[#008B97] text-white font-bold flex items-center justify-center shadow-sm border border-[#00A8B5]/30`}
        >
          {initials || 'IN'}
        </div>
      )}

      {isAvailable && (
        <span
          className="absolute -bottom-0.5 -end-0.5 w-3.5 h-3.5 rounded-full bg-[#00A8B5] border-2 border-white dark:border-[#0E1624] shadow-sm"
          title="Available Immediately"
        />
      )}
    </div>
  );
};
