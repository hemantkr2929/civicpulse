import React from 'react';
import { 
  Clock, 
  Cpu, 
  FileCheck, 
  CheckCircle2, 
  UserCheck, 
  Wrench, 
  PartyPopper, 
  Archive, 
  XCircle, 
  RotateCcw 
} from 'lucide-react';

const STATUS_CONFIG = {
  SUBMITTED: {
    label: 'Submitted',
    bg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    dot: 'bg-amber-400',
    icon: Clock,
  },
  AI_ANALYSIS: {
    label: 'AI Analysis',
    bg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    dot: 'bg-cyan-400 animate-pulse',
    icon: Cpu,
  },
  PENDING_REVIEW: {
    label: 'Pending Review',
    bg: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    dot: 'bg-purple-400',
    icon: FileCheck,
  },
  VERIFIED: {
    label: 'Verified',
    bg: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    dot: 'bg-blue-400',
    icon: CheckCircle2,
  },
  ASSIGNED: {
    label: 'Assigned',
    bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
    dot: 'bg-indigo-400',
    icon: UserCheck,
  },
  IN_PROGRESS: {
    label: 'In Progress',
    bg: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    dot: 'bg-amber-400 animate-ping',
    icon: Wrench,
  },
  RESOLVED: {
    label: 'Resolved',
    bg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40',
    dot: 'bg-emerald-400',
    icon: PartyPopper,
  },
  CLOSED: {
    label: 'Closed',
    bg: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
    dot: 'bg-slate-400',
    icon: Archive,
  },
  REJECTED: {
    label: 'Rejected',
    bg: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    dot: 'bg-rose-400',
    icon: XCircle,
  },
  REOPENED: {
    label: 'Reopened',
    bg: 'bg-orange-500/15 text-orange-400 border-orange-500/40',
    dot: 'bg-orange-400 animate-bounce',
    icon: RotateCcw,
  },
};

export const StatusBadge = ({ status, size = 'sm' }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.SUBMITTED;
  const Icon = config.icon;

  const sizeClasses = {
    xs: 'px-2 py-0.5 text-xs',
    sm: 'px-2.5 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base font-semibold',
  }[size] || 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${config.bg} ${sizeClasses}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      <Icon className="w-3.5 h-3.5" />
      <span>{config.label}</span>
    </span>
  );
};
