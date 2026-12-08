import React from 'react';
import {
  Hash,
  SearchCheck,
  CopyCheck,
  Zap,
  HelpCircle,
  ListOrdered,
  Palette,
  Tags,
} from 'lucide-react';

const ICON_CONFIG = {
  count: {
    Icon: Hash,
    bg: 'bg-amber-100 border-amber-200',
    color: 'text-amber-600',
    badge: '3?',
  },
  'which-appeared': {
    Icon: SearchCheck,
    bg: 'bg-sky-100 border-sky-200',
    color: 'text-sky-600',
    badge: '✓',
  },
  'twin-diff': {
    Icon: CopyCheck,
    bg: 'bg-rose-100 border-rose-200',
    color: 'text-rose-600',
    badge: '2×',
  },
  'flash-order': {
    Icon: Zap,
    bg: 'bg-emerald-100 border-emerald-200',
    color: 'text-emerald-600',
    badge: '1-5',
  },
  'yes-no': {
    Icon: HelpCircle,
    bg: 'bg-violet-100 border-violet-200',
    color: 'text-violet-600',
    badge: '?!',
  },
  'sequence-sort': {
    Icon: ListOrdered,
    bg: 'bg-orange-100 border-orange-200',
    color: 'text-orange-600',
    badge: '1-3',
  },
  'color-card': {
    Icon: Palette,
    bg: 'bg-cyan-100 border-cyan-200',
    color: 'text-cyan-600',
    badge: '2-Stp',
  },
  'double-pair': {
    Icon: Tags,
    bg: 'bg-fuchsia-100 border-fuchsia-200',
    color: 'text-fuchsia-600',
    badge: '1-6',
  },
};

export function ModeIcon({ modeId, size = 'md' }) {
  const cfg = ICON_CONFIG[modeId] || ICON_CONFIG.count;
  const { Icon } = cfg;

  if (size === 'sm') {
    return (
      <div
        className={`w-10 h-10 rounded-xl border-2 ${cfg.bg} flex items-center justify-center shrink-0`}
      >
        <Icon className={`w-5 h-5 ${cfg.color} stroke-[2.5]`} />
      </div>
    );
  }

  return (
    <div
      className={`relative w-15 h-15 rounded-2xl border-2 ${cfg.bg} flex items-center justify-center shrink-0 shadow-xs`}
    >
      <Icon className={`w-8 h-8 ${cfg.color} stroke-[2.3]`} />
      <span className="absolute -bottom-1.5 -right-1.5 px-2 py-0.5 rounded-full bg-[#1E295B] text-white font-display font-bold text-[10px] border-2 border-white shadow leading-none">
        {cfg.badge}
      </span>
    </div>
  );
}
