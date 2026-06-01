import type { TaskPriority } from '../../types';

interface BadgeProps {
  priority: TaskPriority;
}

const priorityConfig: Record<TaskPriority, { label: string; classes: string }> = {
  low: {
    label: 'Low',
    classes: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  },
  medium: {
    label: 'Medium',
    classes: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  },
  high: {
    label: 'High',
    classes: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  },
};

export default function Badge({ priority }: BadgeProps) {
  const config = priorityConfig[priority];

  return (
    <span
      className={`
        inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium
        border ${config.classes}
      `}
    >
      {config.label}
    </span>
  );
}
