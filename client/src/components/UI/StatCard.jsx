export function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'green',
}) {
  const toneCls = {
    green: 'bg-emerald-50 text-[#15803D] dark:bg-emerald-950/60 dark:text-emerald-400',
    pine: 'bg-[#0B3B2E]/10 text-[#0B3B2E] dark:bg-emerald-900/40 dark:text-emerald-300',
    gold: 'bg-[#FEF3C7] text-[#D97706] dark:bg-amber-950/60 dark:text-amber-400',
    red: 'bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/60 dark:text-red-400',
  }[tone];

  return (
    <div className="kb-card p-5 flex items-start justify-between gap-4 transition-shadow hover:shadow-elevated">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-[#64748B] dark:text-slate-400">
          {label}
        </p>
        <p className="mt-2 text-2xl sm:text-3xl font-heading font-extrabold text-[#0F172A] dark:text-white tabular-nums">
          {value}
        </p>
        {subtext && (
          <p className="mt-1 text-xs text-[#475569] dark:text-slate-400">
            {subtext}
          </p>
        )}
      </div>
      {Icon && (
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${toneCls}`}
        >
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
