import { cn } from '../../utils/helpers';

const ACCENTS = {
  indigo: 'bg-indigo-50 text-indigo-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  blue: 'bg-blue-50 text-blue-600',
  rose: 'bg-rose-50 text-rose-600',
  violet: 'bg-violet-50 text-violet-600',
};

export const StatCard = ({ title, value, subtitle, icon: Icon, accent = 'indigo' }) => (
  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft transition-transform duration-150 hover:-translate-y-0.5">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          {value ?? 0}
        </p>
        {subtitle && (
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        )}
      </div>
      {Icon && (
        <div
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
            ACCENTS[accent] || ACCENTS.indigo
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
  </div>
);
