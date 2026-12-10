import { Recycle } from 'lucide-react';

export function BrandLogo({ size = 'md', light = false }) {
  const boxCls =
    size === 'sm' ? 'w-8 h-8 rounded-lg' : 'w-9 h-9 rounded-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${boxCls} bg-[#0B3B2E] text-white flex items-center justify-center shadow-sm border border-[#15803D]/30`}
      >
        <Recycle className={size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} />
      </div>
      <div className="leading-tight">
        <span
          className={`font-heading font-extrabold tracking-tight block ${
            size === 'sm' ? 'text-base' : 'text-lg'
          } ${light ? 'text-white' : 'text-[#0B3B2E] dark:text-white'}`}
        >
          Kachara Bazar
        </span>
        <span
          className={`text-[11px] font-medium block -mt-0.5 ${
            light
              ? 'text-emerald-200/90'
              : 'text-[#64748B] dark:text-slate-400'
          }`}
        >
          Bhopal Smart Civic Pilot
        </span>
      </div>
    </div>
  );
}
