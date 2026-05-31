const STATUS_CONFIG = {
  open: {
    label: 'Open',
    bg: 'bg-blue-500/15',
    text: 'text-blue-400',
    ring: 'ring-blue-500/30',
    dot: 'bg-blue-400',
  },
  'in-progress': {
    label: 'In Progress',
    bg: 'bg-amber-500/15',
    text: 'text-amber-400',
    ring: 'ring-amber-500/30',
    dot: 'bg-amber-400',
  },
  resolved: {
    label: 'Resolved',
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-400',
    ring: 'ring-emerald-500/30',
    dot: 'bg-emerald-400',
  },
  closed: {
    label: 'Closed',
    bg: 'bg-slate-500/15',
    text: 'text-slate-400',
    ring: 'ring-slate-500/30',
    dot: 'bg-slate-400',
  },
};

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.open;

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide
        ${config.bg} ${config.text} ring-1 ${config.ring}
        transition-all duration-300 hover:scale-105
      `}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot} animate-pulse-slow`} />
      {config.label}
    </span>
  );
}
