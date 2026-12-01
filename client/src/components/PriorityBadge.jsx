import React from 'react';
import { AlertCircle, AlertTriangle, AlertOctagon, Info } from 'lucide-react';

const PRIORITY_CONFIG = {
  LOW: {
    label: 'Low Priority',
    short: 'Low',
    bg: 'bg-slate-500/10 text-slate-300 border-slate-600/40',
    dot: 'bg-slate-400',
    icon: Info,
  },
  MEDIUM: {
    label: 'Medium Priority',
    short: 'Medium',
    bg: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    dot: 'bg-sky-400',
    icon: AlertCircle,
  },
  HIGH: {
    label: 'High Priority',
    short: 'High',
    bg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    dot: 'bg-amber-400',
    icon: AlertTriangle,
  },
  CRITICAL: {
    label: 'Critical Priority',
    short: 'Critical',
    bg: 'bg-rose-500/20 text-rose-400 border-rose-500/50 shadow-sm shadow-rose-950',
    dot: 'bg-rose-500 animate-pulse',
    icon: AlertOctagon,
  },
};

export const PriorityBadge = ({ priority, short = false, size = 'sm' }) => {
  const config = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.MEDIUM;
  const Icon = config.icon;

  const sizeClasses = {
    xs: 'px-2 py-0.5 text-xs',
    sm: 'px-2.5 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base font-semibold',
  }[size] || 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold tracking-wide uppercase ${config.bg} ${sizeClasses}`}
    >
      <span className={`w-2 h-2 rounded-full ${config.dot}`} />
      <Icon className="w-3.5 h-3.5" />
      <span>{short ? config.short : config.label}</span>
    </span>
  );
};
