import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Truck,
  Coins,
  Leaf,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { PublicNavbar } from '../../components/Layout/PublicNavbar';
import { PublicFooter } from '../../components/Layout/PublicFooter';
import { HotspotMap } from '../../components/Map/HotspotMap';
import { SkeletonBox } from '../../components/UI/Skeleton';
import { StatusBadge } from '../../components/UI/StatusBadge';
import api from '../../services/api';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Segregate & Schedule',
    desc: 'Sort wet, dry, recyclable, or e-waste at home, pin your Bhopal ward address, and pick a doorstep collection slot.',
    icon: Leaf,
  },
  {
    step: '02',
    title: 'Track Ward Fleet Live',
    desc: 'Follow your ward’s assigned tipper truck or e-cart in real time and receive an arrival alert within 500m.',
    icon: Truck,
  },
  {
    step: '03',
    title: 'Crew Verification',
    desc: 'Sanitation workers inspect segregation quality on-site and credit verified Eco-Points directly to your citizen ledger.',
    icon: ShieldCheck,
  },
  {
    step: '04',
    title: 'Redeem Civic Rewards',
    desc: 'Exchange Eco-Points for BMC tax rebates, BCLL transit passes, vermicompost bags, and local mandi vouchers.',
    icon: Coins,
  },
];

export default function LandingPage() {
  const [stats, setStats] = useState(null);
  const [dumps, setDumps] = useState([]);
  const [dumpFilter, setDumpFilter] = useState('all');
  const [loadingMap, setLoadingMap] = useState(true);

  useEffect(() => {
    api
      .get('/public/stats', { silent: true })
      .then((res) => setStats(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoadingMap(true);
    api
      .get(`/public/dumps?status=${dumpFilter}`, { silent: true })
      .then((res) => setDumps(res.data.dumps || []))
      .catch(() => setDumps([]))
      .finally(() => setLoadingMap(false));
  }, [dumpFilter]);

  const pilot = stats?.pilot;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF8] dark:bg-[#0B1410]">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12">
          <div className="bg-[#0B3B2E] text-white rounded-3xl p-8 sm:p-12 lg:p-14 shadow-elevated border border-emerald-900/50">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-emerald-100">
                  <MapPin className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Bhopal Municipal Corporation · 8-Ward Smart Civic Pilot</span>
                </div>

                <h1 className="font-heading font-extrabold text-3xl sm:text-5xl leading-[1.1] tracking-tight">
                  Segregate. Track. Earn. Recycle.
                </h1>

                <p className="text-base sm:text-lg text-emerald-100/90 max-w-2xl leading-relaxed">
                  Kachara Bazar connects Bhopal households, sanitation crews,
                  and municipal ward command centers on one verified circular
                  waste platform—turning clean source segregation into tangible
                  civic rewards.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-sm transition shadow-sm"
                  >
                    Start Citizen Account
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#0B3B2E] hover:bg-emerald-50 font-semibold text-sm transition"
                  >
                    Instant Demo Access
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="bg-white/10 border border-white/15 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                      Live Pilot Telemetry
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-200">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Bhopal Pilot Active
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white/10 rounded-xl p-3.5">
                      <p className="text-[11px] text-emerald-100/75">Pilot Wards</p>
                      <p className="text-2xl font-heading font-extrabold tabular-nums mt-0.5">
                        {pilot ? pilot.pilotWards : '8'}
                      </p>
                    </div>
                    <div className="bg-white/10 rounded-xl p-3.5">
                      <p className="text-[11px] text-emerald-100/75">Verified Pickups</p>
                      <p className="text-2xl font-heading font-extrabold tabular-nums mt-0.5">
                        {pilot ? pilot.verifiedPickups : '—'}
                      </p>
                    </div>
                    <div className="bg-white/10 rounded-xl p-3.5">
                      <p className="text-[11px] text-emerald-100/75">Waste Diverted</p>
                      <p className="text-2xl font-heading font-extrabold tabular-nums mt-0.5">
                        {pilot ? `${pilot.totalKgDiverted} kg` : '—'}
                      </p>
                    </div>
                    <div className="bg-white/10 rounded-xl p-3.5">
                      <p className="text-[11px] text-emerald-100/75">CO₂ Prevented</p>
                      <p className="text-2xl font-heading font-extrabold tabular-nums mt-0.5">
                        {pilot ? `${pilot.co2SavedKg} kg` : '—'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Urban Civic Context Stats Strip */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div className="kb-card p-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400 uppercase tracking-wider">
                India Urban MSW
              </p>
              <p className="mt-1 text-2xl font-heading font-extrabold text-[#0F172A] dark:text-white tabular-nums">
                1.7 Lakh TPD
              </p>
              <p className="text-xs text-[#475569] dark:text-slate-400 mt-0.5">
                Daily municipal solid waste generated
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400 uppercase tracking-wider">
                Bhopal Daily Generation
              </p>
              <p className="mt-1 text-2xl font-heading font-extrabold text-[#0B3B2E] dark:text-emerald-400 tabular-nums">
                850 TPD
              </p>
              <p className="text-xs text-[#475569] dark:text-slate-400 mt-0.5">
                City-wide municipal collection load
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400 uppercase tracking-wider">
                BMC Municipal Footprint
              </p>
              <p className="mt-1 text-2xl font-heading font-extrabold text-[#0F172A] dark:text-white tabular-nums">
                85 Wards
              </p>
              <p className="text-xs text-[#475569] dark:text-slate-400 mt-0.5">
                469 GPS-equipped collection vehicles
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400 uppercase tracking-wider">
                Dumps Cleared (Pilot)
              </p>
              <p className="mt-1 text-2xl font-heading font-extrabold text-[#15803D] dark:text-emerald-400 tabular-nums">
                {pilot ? pilot.clearedDumps : '2'} Cleared
              </p>
              <p className="text-xs text-[#475569] dark:text-slate-400 mt-0.5">
                Geo-verified before & after clearance
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Public Garbage Hotspot Map */}
        <section
          id="hotspot-map"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14"
        >
          <div className="kb-card p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626] mb-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Public Civic Transparency Map</span>
                </div>
                <h2 className="font-heading font-bold text-2xl text-[#0F172A] dark:text-white">
                  Bhopal Garbage Hotspot Tracker
                </h2>
                <p className="text-sm text-[#475569] dark:text-slate-400 mt-1">
                  Live citizen-reported open dumps and verified BMC clearances across 8 pilot wards.
                </p>
              </div>

              <div className="inline-flex p-1 rounded-xl bg-[#F1F5F2] dark:bg-[#192820] border border-[#E2E8F0] dark:border-[#253A2F]">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'active', label: 'Active' },
                  { key: 'cleared', label: 'Cleared' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setDumpFilter(tab.key)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                      dumpFilter === tab.key
                        ? 'bg-[#0B3B2E] text-white shadow-sm'
                        : 'text-[#475569] dark:text-slate-300 hover:text-[#0F172A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {loadingMap ? (
              <SkeletonBox className="h-[400px] w-full rounded-2xl" />
            ) : (
              <HotspotMap dumps={dumps} height="400px" />
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              {dumps.slice(0, 3).map((d) => (
                <div
                  key={d._id}
                  className="p-3.5 rounded-xl bg-[#F8FAF8] dark:bg-[#16231D] border border-[#E2E8F0] dark:border-[#1E2E26] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#0B3B2E] dark:text-emerald-400">
                      {d.ward?.name || 'Bhopal'}
                    </span>
                    <StatusBadge status={d.status} />
                  </div>
                  <p className="text-xs font-semibold text-[#0F172A] dark:text-white truncate">
                    {d.address}
                  </p>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400 line-clamp-1">
                    {d.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4-Step Circular Workflow Showcase */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Circular Civic Architecture</span>
              </div>
              <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#0F172A] dark:text-white">
                How Kachara Bazar Works
              </h2>
            </div>
            <Link
              to="/about"
              className="text-sm font-semibold text-[#15803D] hover:text-[#166534] inline-flex items-center gap-1"
            >
              Read technical overview <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WORKFLOW_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="kb-card p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-xl bg-[#F1F5F2] dark:bg-[#192820] text-[#0B3B2E] dark:text-emerald-400 flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-heading font-extrabold text-sm text-[#64748B] tabular-nums">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="font-heading font-bold text-lg text-[#0F172A] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#475569] dark:text-slate-400 mt-2 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-[#E2E8F0] dark:border-[#1E2E26] flex items-center gap-1.5 text-xs font-medium text-[#15803D] dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verified on-chain ledger</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
