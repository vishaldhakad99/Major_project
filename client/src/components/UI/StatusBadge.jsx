const STATUS_STYLES = {
  // Pickup & general statuses
  pending:
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  assigned:
    'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60',
  on_the_way:
    'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/60',
  collected:
    'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800/60',
  verified:
    'bg-emerald-50 text-[#15803D] border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  completed:
    'bg-emerald-50 text-[#15803D] border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  cleared:
    'bg-emerald-50 text-[#15803D] border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  fulfilled:
    'bg-emerald-50 text-[#15803D] border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  resolved:
    'bg-emerald-50 text-[#15803D] border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  cancelled:
    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
  missed:
    'bg-red-50 text-[#DC2626] border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60',
  open:
    'bg-[#FEE2E2] text-[#DC2626] border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60',
  high:
    'bg-[#FEE2E2] text-[#DC2626] border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60',
  medium:
    'bg-[#FEF3C7] text-[#D97706] border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  low:
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  in_progress:
    'bg-emerald-50 text-[#15803D] border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  on_route:
    'bg-emerald-50 text-[#15803D] border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  scheduled:
    'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60',
  idle:
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  maintenance:
    'bg-[#FEF3C7] text-[#D97706] border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  investigating:
    'bg-[#FEF3C7] text-[#D97706] border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  issued:
    'bg-[#FEF3C7] text-[#D97706] border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  reached:
    'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/60',
  skipped:
    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
  correct:
    'bg-emerald-50 text-[#15803D] border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  partial:
    'bg-[#FEF3C7] text-[#D97706] border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  none:
    'bg-[#FEE2E2] text-[#DC2626] border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60',
};

export function StatusBadge({ status, className = '' }) {
  const key = String(status || 'pending').toLowerCase();
  const label = key.replace(/_/g, ' ');
  const style =
    STATUS_STYLES[key] ||
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${style} ${className}`}
    >
      {label}
    </span>
  );
}
