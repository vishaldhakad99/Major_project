import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Route as RouteIcon, ClipboardCheck, AlertTriangle, Wrench, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { PageHeader } from '../../components/UI/PageHeader';
import { StatCard } from '../../components/UI/StatCard';
import { StatusBadge } from '../../components/UI/StatusBadge';
import { CardSkeleton } from '../../components/UI/Skeleton';
import api from '../../services/api';

export default function WorkerDashboard() {
  const { user } = useAuthStore();
  const [routes, setRoutes] = useState([]);
  const [pickups, setPickups] = useState([]);
  const [dumps, setDumps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/routes', { silent: true }),
      api.get('/pickups', { silent: true }),
      api.get('/dumps?scope=assigned', { silent: true }),
    ])
      .then(([rRes, pRes, dRes]) => {
        setRoutes(rRes.data.routes || []);
        setPickups(pRes.data.pickups || []);
        setDumps(dRes.data.dumps || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const activeRoutes = routes.filter((r) => r.status !== 'completed' && r.status !== 'cancelled');
  const pendingPickups = pickups.filter((p) => !['verified', 'cancelled', 'missed'].includes(p.status));
  const openDumps = dumps.filter((d) => d.status !== 'cleared');

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Crew Console · ${user?.name || 'Worker'}`}
        subtitle={`${user?.ward?.name || 'Bhopal Municipal Pilot'} · Manage assigned routes, segregation audits, and dump clearances.`}
        actions={
          <Link
            to="/worker/route"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition"
          >
            <RouteIcon className="w-4 h-4" />
            Open Active Route
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Active Routes"
          value={activeRoutes.length}
          subtext={`${routes.length} total assigned`}
          icon={RouteIcon}
          tone="pine"
        />
        <StatCard
          label="Pending Pickups"
          value={pendingPickups.length}
          subtext="Awaiting collection / verification"
          icon={ClipboardCheck}
          tone="green"
        />
        <StatCard
          label="Assigned Hotspots"
          value={openDumps.length}
          subtext="Clear with photo proof"
          icon={AlertTriangle}
          tone="red"
        />
      </div>

      {loading ? (
        <CardSkeleton lines={4} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="kb-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold text-base text-[#0F172A] dark:text-white">
                Assigned Routes
              </h2>
              <Link to="/worker/route" className="text-xs font-semibold text-[#15803D] hover:underline">
                Manage stops →
              </Link>
            </div>
            {routes.length === 0 ? (
              <p className="text-xs text-[#64748B]">No routes assigned yet.</p>
            ) : (
              <div className="space-y-3">
                {routes.slice(0, 4).map((r) => (
                  <div
                    key={r._id}
                    className="p-3.5 rounded-xl bg-[#F8FAF8] dark:bg-[#16231D] border border-[#E2E8F0] dark:border-[#1E2E26] flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#0F172A] dark:text-white">
                        {r.name}
                      </p>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Vehicle: {r.vehicle?.regNumber || 'TBD'} · {r.stops?.length || 0} stops
                      </p>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="kb-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold text-base text-[#0F172A] dark:text-white">
                Assigned Dump Hotspots
              </h2>
              <Link to="/worker/dumps" className="text-xs font-semibold text-[#15803D] hover:underline">
                Open clearance queue →
              </Link>
            </div>
            {dumps.length === 0 ? (
              <p className="text-xs text-[#64748B]">No dump hotspots assigned.</p>
            ) : (
              <div className="space-y-3">
                {dumps.slice(0, 4).map((d) => (
                  <div
                    key={d._id}
                    className="p-3.5 rounded-xl bg-[#F8FAF8] dark:bg-[#16231D] border border-[#E2E8F0] dark:border-[#1E2E26] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0F172A] dark:text-white truncate">
                        {d.address}
                      </p>
                      <p className="text-xs text-[#64748B] truncate mt-0.5">
                        {d.description}
                      </p>
                    </div>
                    <StatusBadge status={d.status} />
                  </div>
                ))}
              </div>
            )}

            <Link
              to="/worker/issues"
              className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-[#D97706] hover:underline"
            >
              <Wrench className="w-3.5 h-3.5" />
              Report roadblock or vehicle breakdown to BMC Admin
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
