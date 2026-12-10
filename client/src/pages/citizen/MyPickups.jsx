import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, PackageCheck, ArrowRight } from 'lucide-react';
import { PageHeader } from '../../components/UI/PageHeader';
import { StatusBadge } from '../../components/UI/StatusBadge';
import { TableSkeleton } from '../../components/UI/Skeleton';
import { EmptyState } from '../../components/UI/EmptyState';
import api from '../../services/api';

const STATUS_TABS = ['all', 'pending', 'assigned', 'on_the_way', 'verified', 'cancelled'];

export default function MyPickups() {
  const [pickups, setPickups] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/pickups?status=${statusFilter}`, { silent: true })
      .then((res) => setPickups(res.data.pickups || []))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Pickups"
        subtitle="Track doorstep collection status, worker segregation verification, and Eco-Points earned."
        actions={
          <Link
            to="/dashboard/pickups/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition"
          >
            <CalendarPlus className="w-4 h-4" />
            New Pickup
          </Link>
        }
      />

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize whitespace-nowrap transition ${
              statusFilter === s
                ? 'bg-[#0B3B2E] text-white'
                : 'bg-white dark:bg-[#111C17] border border-[#E2E8F0] dark:border-[#1E2E26] text-[#475569] dark:text-slate-300'
            }`}
          >
            {s.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : pickups.length === 0 ? (
        <EmptyState
          icon={PackageCheck}
          title="No pickups match this filter"
          description="Schedule a new segregated pickup or switch status filters above."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pickups.map((p) => (
            <Link
              key={p._id}
              to={`/dashboard/pickups/${p._id}`}
              className="kb-card p-5 hover:border-[#15803D] hover:shadow-elevated transition flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#0B3B2E] dark:text-emerald-400">
                      {p.wasteType}
                    </span>
                    <span className="text-xs text-[#64748B]">
                      · {p.ward?.code || 'Bhopal'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-white mt-1">
                    {p.address}
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                    Slot: {p.slot} · {p.estimatedWeightKg} kg
                  </p>
                </div>
                <StatusBadge status={p.status} />
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E2E26] flex items-center justify-between text-xs">
                <span className="text-[#475569] dark:text-slate-400">
                  {new Date(p.createdAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                  {p.pointsAwarded > 0 ? `+${p.pointsAwarded} pts · ` : ''}
                  View timeline <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
