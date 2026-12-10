import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Database,
  Radio,
  MapPin,
  Award,
  Users,
  ArrowRight,
} from 'lucide-react';
import { PublicNavbar } from '../../components/Layout/PublicNavbar';
import { PublicFooter } from '../../components/Layout/PublicFooter';

const TEAM = [
  { name: 'Sourabh Patel', role: 'Full-Stack Architecture & GeoJSON APIs' },
  { name: 'Vishal Dhakad', role: 'Real-Time Fleet Telemetry & Frontend Systems' },
  { name: 'Rehman Khan', role: 'Database Modeling & Eco-Reward Ledger' },
  { name: 'Zeeshan Ashraf', role: 'Field Operations UX & Testing Suite' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF8] dark:bg-[#0B1410]">
      <PublicNavbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <section className="kb-card p-8 sm:p-10 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#0B3B2E] text-white">
            SIRTE Bhopal · Civic-Tech Capstone
          </span>
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-[#0F172A] dark:text-white">
            Building Verified Circular Waste Infrastructure for Bhopal
          </h1>
          <p className="text-base text-[#475569] dark:text-slate-300 max-w-3xl leading-relaxed">
            Bhopal generates roughly 850 tonnes per day of municipal solid waste
            across 85 wards. While doorstep collection vehicles already operate
            with GPS hardware, households lack verified feedback loops for source
            segregation and transparent tracking of open dump clearances. Kachara
            Bazar bridges citizens, sanitation workers, and BMC ward supervisors
            in real time.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="kb-card p-6 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#F1F5F2] dark:bg-[#192820] text-[#0B3B2E] dark:text-emerald-400 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <h2 className="font-heading font-bold text-lg text-[#0F172A] dark:text-white">
              GeoJSON & Atomic Ledger
            </h2>
            <p className="text-sm text-[#475569] dark:text-slate-400 leading-relaxed">
              MongoDB Atlas with `2dsphere` spatial indexing powers ward pickups,
              dump hotspots, and 24-hour TTL telemetry logs. Eco-Point credits
              and reward stock debits use atomic conditional updates with
              double-credit protection.
            </p>
          </div>

          <div className="kb-card p-6 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#F1F5F2] dark:bg-[#192820] text-[#0B3B2E] dark:text-emerald-400 flex items-center justify-center">
              <Radio className="w-5 h-5" />
            </div>
            <h2 className="font-heading font-bold text-lg text-[#0F172A] dark:text-white">
              Socket.io Proximity Alerts
            </h2>
            <p className="text-sm text-[#475569] dark:text-slate-400 leading-relaxed">
              Active route vehicles broadcast telemetry to ward rooms and fire
              automated arrival alerts when a collection truck approaches within
              500 meters of a scheduled household pickup.
            </p>
          </div>

          <div className="kb-card p-6 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#F1F5F2] dark:bg-[#192820] text-[#0B3B2E] dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="font-heading font-bold text-lg text-[#0F172A] dark:text-white">
              Hardened Civic Security
            </h2>
            <p className="text-sm text-[#475569] dark:text-slate-400 leading-relaxed">
              Enforces `httpOnly` JWT sessions, strict CORS origin allowlisting,
              rate limiting, NoSQL `$`-operator and prototype-pollution
              sanitization, and role-based access control across citizen, worker,
              and admin endpoints.
            </p>
          </div>
        </section>

        <section className="kb-card p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] mb-1">
                <Users className="w-3.5 h-3.5" />
                <span>Project Team · SIRTE Bhopal</span>
              </div>
              <h2 className="font-heading font-bold text-2xl text-[#0F172A] dark:text-white">
                Engineering & Faculty Guidance
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FEF3C7] text-[#D97706] border border-amber-200 text-xs font-semibold">
              <Award className="w-4 h-4" />
              <span>Project Guide: Prof. Virendra Singh</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TEAM.map((member) => (
              <div
                key={member.name}
                className="p-4 rounded-xl bg-[#F8FAF8] dark:bg-[#16231D] border border-[#E2E8F0] dark:border-[#1E2E26]"
              >
                <p className="font-heading font-bold text-base text-[#0F172A] dark:text-white">
                  {member.name}
                </p>
                <p className="text-xs text-[#475569] dark:text-slate-400 mt-1">
                  {member.role}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] dark:border-[#1E2E26]">
            <div className="flex items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
              <MapPin className="w-4 h-4 text-[#15803D]" />
              <span>Sagar Institute of Research & Technology Excellence (SIRTE), Bhopal</span>
            </div>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition"
            >
              Launch Demo Console <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
