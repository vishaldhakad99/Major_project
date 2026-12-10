export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="kb-card p-10 text-center flex flex-col items-center justify-center">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#F1F5F2] dark:bg-[#192820] text-[#0B3B2E] dark:text-emerald-400 flex items-center justify-center mb-4">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="font-heading font-bold text-base text-[#0F172A] dark:text-white">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-[#475569] dark:text-slate-400 max-w-md mt-1.5">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
