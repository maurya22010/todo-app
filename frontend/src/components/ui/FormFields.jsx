import { forwardRef } from 'react';
import { cn } from '../../utils/helpers';

export const Textarea = forwardRef(
  ({ label, error, className = '', id, rows = 4, ...props }, ref) => {
    const fieldId = id || props.name;
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={fieldId}
            className="block text-sm font-medium text-slate-700"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={fieldId}
          rows={rows}
          className={cn(
            'block w-full min-h-[96px] rounded-lg border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-500 disabled:cursor-not-allowed disabled:bg-slate-100 resize-none scrollbar-thin',
            error
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-slate-200',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export const Select = forwardRef(
  ({ label, error, children, className = '', id, ...props }, ref) => {
    const fieldId = id || props.name;
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={fieldId}
            className="block text-sm font-medium text-slate-700"
          >
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={fieldId}
          className={cn(
            'block w-full h-10 rounded-lg border bg-white pl-3.5 pr-9 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-500 disabled:cursor-not-allowed disabled:bg-slate-100',
            error
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-slate-200',
            className
          )}
          {...props}
        >
          {children}
        </select>
        {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';
