import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Leaf,
  Coins,
  Flame,
  CalendarPlus,
  Truck,
  AlertTriangle,
  Megaphone,
  ArrowRight,
  Gift,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { PageHeader } from '../../components/UI/PageHeader';
import { StatCard } from '../../components/UI/StatCard';
import { StatusBadge } from '../../components/UI/StatusBadge';
import { CardSkeleton } from '../../components/UI/Skeleton';
import { EmptyState } from '../../components/UI/EmptyState';
import api from '../../services/api';

function getTierInfo(lifetimePoints = 0) {
  if (lifetimePoints >= 500) {
    return { name: 'Bhopal Green Guardian', next: 1000, pct: 100 };
  }
  if (lifetimePoints >= 200) {
    return {
      name: 'Ward Eco Champion',
      next: 500,
      pct: Math.min(100, Math.round(((lifetimePoints - 200) / 300) * 100)),
    };
  }
  return {
    name: 'Segregation Starter',
    next: 200,
    pct: Math.min(100, Math.round((lifetimePoints / 200) * 100)),
  };
}

export default function CitizenOverview() {
  const { user, fetchMe } = useAuthStore();
  const [pickups, setPickups] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMe({ silent: true });
    Promise.all([
      api.get('/pickups', { silent: true }),
      api.get('/announcements', { silent: true }),
    ])
      .then(([pRes, aRes]) => {
        setPickups(pRes.data.pickups || []);
        setAnnouncements(aRes.data.announcements || []);
      })
      .finally(() => setLoading(false));
  }, [fetchMe]);

  const verifiedPickups = pickups.filter((p) => p.status === 'verified');
  const kgSegregated = verifiedPickups
    .reduce((sum, p) => sum + (Number(p.estimatedWeightKg) || 3.5), 0)
    .toFixed(1);
  const co2Saved = (Number(kgSegregated) * 0.82).toFixed(1);
  const tier = getTierInfo(user?.lifetimePoints || 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Namaste, ${user?.name?.split(' ')[0] || 'Citizen'}`}
        subtitle={`${user?.ward?.name || 'Bhopal Pilot Ward'} · Track your segregated pickups and circular eco-worth.`}
        actions={
          <Link
            to="/dashboard/pickups/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition shadow-sm"
          >
            <CalendarPlus className="w-4 h-4" />
            Schedule Pickup
          </Link>
        }
      />

      {/* "Your Worth" Environmental Impact Hero Card */}
      <div className="bg-[#0B3B2E] text-white rounded-2xl p-6 sm:p-7 shadow-elevated border border-emerald-900/50">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-emerald-200">
              <Leaf className="w-3.5 h-3.5" />
              <span>Your Environmental Worth · {tier.name}</span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="font-heading font-extrabold text-4xl sm:text-5xl tabular-nums">
                {user?.ecoBalance ?? 0}
              </span>
              <span className="text-sm font-medium text-emerald-200">
                Available Eco-Points (Lifetime: {user?.lifetimePoints ?? 0} pts)
              </span>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs text-emerald-100/80">
                <span>Tier milestone progress</span>
                <span className="tabular-nums font-semibold">
                  {user?.lifetimePoints ?? 0} / {tier.next} pts
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#D97706] transition-all duration-500"
                  style={{ width: `${Math.max(8, tier.pct)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
            <div className="bg-white/10 rounded-xl p-3.5 text-center">
              <p className="text-[11px] text-emerald-100/75">Segregated</p>
              <p className="text-xl font-heading font-extrabold tabular-nums mt-0.5">
                {kgSegregated} kg
              </p>
            </div>
            <div className="bg-white/10 rounded-xl p-3.5 text-center">
              <p className="text-[11px] text-emerald-100/75">CO₂ Saved</p>
              <p className="text-xl font-heading font-extrabold tabular-nums mt-0.5">
                {co2Saved} kg
              </p>
            </div>
            <div className="bg-white/10 rounded-xl p-3.5 text-center">
              <p className="text-[11px] text-emerald-100/75">Streak</p>
              <p className="text-xl font-heading font-extrabold tabular-nums mt-0.5 inline-flex items-center gap-1 justify-center">
                <Flame className="w-4 h-4 text-amber-400" />
                {user?.streakCount ?? 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick KPIs & Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total Pickups"
          value={pickups.length}
          subtext={`${verifiedPickups.length} verified by BMC crew`}
          icon={Leaf}
          tone="green"
        />
        <StatCard
          label="Eco-Balance"
          value={`${user?.ecoBalance ?? 0} pts`}
          subtext="Redeemable in Rewards Bazar"
          icon={Coins}
          tone="gold"
        />
        <StatCard
          label="Active Streak"
          value={`${user?.streakCount ?? 0} clean`}
          subtext="+20 pts per verified pickup"
          icon={Flame}
          tone="pine"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Pickups */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-lg text-[#0F172A] dark:text-white">
              Recent Pickups
            </h2>
            <Link
              to="/dashboard/pickups"
              className="text-xs font-semibold text-[#15803D] hover:underline inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <CardSkeleton lines={3} />
          ) : pickups.length === 0 ? (
            <EmptyState
              icon={CalendarPlus}
              title="No pickups scheduled yet"
              description="Schedule your first doorstep segregated waste pickup and start earning Eco-Points."
              action={
                <Link
                  to="/dashboard/pickups/new"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs font-semibold"
                >
                  Schedule First Pickup
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {pickups.slice(0, 4).map((p) => (
                <Link
                  key={p._id}
                  to={`/dashboard/pickups/${p._id}`}
                  className="block kb-card p-4 hover:border-[#15803D] transition"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#0B3B2E] dark:text-emerald-400">
                          {p.wasteType}
                        </span>
                        <span className="text-xs text-[#64748B]">· {p.slot}</span>
                      </div>
                      <p className="text-sm font-medium text-[#0F172A] dark:text-white truncate mt-1">
                        {p.address}
                      </p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <StatusBadge status={p.status} />
                      {p.pointsAwarded > 0 && (
                        <p className="text-xs font-bold text-[#D97706] tabular-nums">
                          +{p.pointsAwarded} pts
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Announcements & Quick Actions */}
        <div className="lg:col-span-5 space-y-4">
          <div className="kb-card p-5 space-y-3">
            <h2 className="font-heading font-bold text-base text-[#0F172A] dark:text-white flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[#15803D]" />
              Ward Bulletins
            </h2>
            {announcements.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                No active ward announcements right now.
              </p>
            ) : (
              <div className="space-y-3">
                {announcements.slice(0, 3).map((a) => (
                  <div
                    key={a._id}
                    className="p-3 rounded-xl bg-[#F8FAF8] dark:bg-[#16231D] border border-[#E2E8F0] dark:border-[#1E2E26]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#0F172A] dark:text-white">
                        {a.title}
                      </p>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-[#15803D] dark:bg-emerald-950/60 dark:text-emerald-300">
                        {a.ward?.code || 'City-Wide'}
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] dark:text-slate-400 mt-1 leading-relaxed">
                      {a.body}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
            <Link
              to="/dashboard/track"
              className="kb-card p-3.5 flex items-center justify-between hover:border-[#15803D] transition"
            >
              <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#0F172A] dark:text-white">
                <Truck className="w-4 h-4 text-[#15803D]" />
                Track Ward Truck Live
              </span>
              <ArrowRight className="w-4 h-4 text-[#64748B]" />
            </Link>
            <Link
              to="/dashboard/dumps/report"
              className="kb-card p-3.5 flex items-center justify-between hover:border-[#DC2626] transition"
            >
              <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#0F172A] dark:text-white">
                <AlertTriangle className="w-4 h-4 text-[#DC2626]" />
                Report Dump (+30 pts)
              </span>
              <ArrowRight className="w-4 h-4 text-[#64748B]" />
            </Link>
            <Link
              to="/dashboard/rewards"
              className="kb-card p-3.5 flex items-center justify-between hover:border-[#D97706] transition"
            >
              <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#0F172A] dark:text-white">
                <Gift className="w-4 h-4 text-[#D97706]" />
                Redeem Eco-Points
              </span>
              <ArrowRight className="w-4 h-4 text-[#64748B]" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
