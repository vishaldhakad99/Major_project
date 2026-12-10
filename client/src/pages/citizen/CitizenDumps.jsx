import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Plus } from 'lucide-react';
import { PageHeader } from '../../components/UI/PageHeader';
import { HotspotMap } from '../../components/Map/HotspotMap';
import { StatusBadge } from '../../components/UI/StatusBadge';
import { TableSkeleton } from '../../components/UI/Skeleton';
import { EmptyState } from '../../components/UI/EmptyState';
import api from '../../services/api';

export default function CitizenDumps() {
  const [dumps, setDumps] = useState([]);
  const [filter, setFilter] = useState('all');
  const [mineOnly, setMineOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filter !== 'all') params.set('status', filter);
    if (mineOnly) params.set('mine', 'true');
    api
      .get(`/dumps?${params.toString()}`, { silent: true })
      .then((res) => setDumps(res.data.dumps || []))
      .finally(() => setLoading(false));
  }, [filter, mineOnly]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bhopal Dump Hotspots"
        subtitle="Track reported illegal dump sites and earn +30 bonus Eco-Points when your report is cleared."
        actions={
          <Link
            to="/dashboard/dumps/report"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-sm font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            Report Hotspot
          </Link>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {['all', 'open', 'assigned', 'cleared'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition ${
                filter === s
                  ? 'bg-[#0B3B2E] text-white'
                  : 'bg-white dark:bg-[#111C17] border border-[#E2E8F0] dark:border-[#1E2E26] text-[#475569] dark:text-slate-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#475569] dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={mineOnly}
            onChange={(e) => setMineOnly(e.target.checked)}
            className="rounded border-[#CBD5E1] text-[#15803D] focus:ring-[#15803D]"
          />
          Only my reports
        </label>
      </div>

      <HotspotMap dumps={dumps} height="340px" />

      {loading ? (
        <TableSkeleton rows={4} />
      ) : dumps.length === 0 ? (
        <EmptyState
          icon={AlertTriangle}
          title="No dump reports found"
          description="Great news—or try switching filters above to view all Bhopal wards."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dumps.map((d) => (
            <div key={d._id} className="kb-card p-5 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold text-[#0B3B2E] dark:text-emerald-400">
                    {d.ward?.name || 'Bhopal Ward'}
                  </span>
                  <h3 className="font-heading font-bold text-sm text-[#0F172A] dark:text-white mt-0.5">
                    {d.address}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <StatusBadge status={d.severity} />
                  <StatusBadge status={d.status} />
                </div>
              </div>
              <p className="text-xs text-[#475569] dark:text-slate-400">
                {d.description}
              </p>
              {d.photoBefore && (
                <img
                  src={d.photoBefore}
                  alt="Reported dump before clearance"
                  className="w-full h-36 object-cover rounded-xl border border-[#E2E8F0]"
                />
              )}
              {d.status === 'cleared' && (
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-xs text-[#15803D] dark:text-emerald-300 font-medium">
                  Cleared {d.clearanceNotes ? `· ${d.clearanceNotes}` : ''}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
