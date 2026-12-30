import { cn } from '../../utils/helpers';

const STATUS_STYLES = {
  pending:
    'bg-amber-100 text-amber-800 border-amber-200',
  'in-progress':
    'bg-blue-100 text-blue-800 border-blue-200',
  completed:
    'bg-emerald-100 text-emerald-800 border-emerald-200',
};

const STATUS_LABELS = {
  pending: 'Pending',
  'in-progress': 'In Progress',
  completed: 'Completed',
};

const PRIORITY_STYLES = {
  low: 'bg-slate-100 text-slate-700 border-slate-200',
  medium:
    'bg-violet-100 text-violet-800 border-violet-200',
  high: 'bg-rose-100 text-rose-800 border-rose-200',
};

export const StatusBadge = ({ status, className = '' }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
      STATUS_STYLES[status] || STATUS_STYLES.pending,
      className
    )}
  >
    <span
      className={cn(
        'h-1.5 w-1.5 rounded-full',
        status === 'completed'
          ? 'bg-emerald-500'
          : status === 'in-progress'
          ? 'bg-blue-500'
          : 'bg-amber-500'
      )}
    />
    {STATUS_LABELS[status] || status}
  </span>
);

export const PriorityBadge = ({ priority, className = '' }) => (
  <span
    className={cn(
      'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize whitespace-nowrap',
      PRIORITY_STYLES[priority] || PRIORITY_STYLES.medium,
      className
    )}
  >
    {priority}
  </span>
);

export const RoleBadge = ({ role }) => (
  <span
    className={cn(
      'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize',
      role === 'admin'
        ? 'bg-brand-100 text-brand-700 border-brand-200'
        : 'bg-slate-100 text-slate-700 border-slate-200'
    )}
  >
    {role}
  </span>
);
