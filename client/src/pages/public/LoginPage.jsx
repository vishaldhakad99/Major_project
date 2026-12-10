import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Truck, UserCheck, ArrowRight, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { PublicNavbar } from '../../components/Layout/PublicNavbar';
import { useAuthStore } from '../../store/useAuthStore';

const DEMO_ACCOUNTS = [
  {
    role: 'Citizen',
    name: 'Ananya Tiwari',
    email: 'citizen@kachrabazar.in',
    ward: 'Arera Colony (Ward 45)',
    desc: 'Schedule pickups, track truck live, report dumps & redeem eco-points.',
    icon: UserCheck,
    badgeCls: 'bg-emerald-50 text-[#15803D] border-emerald-200',
  },
  {
    role: 'Sanitation Worker',
    name: 'Ramesh Verma',
    email: 'worker1@kachrabazar.in',
    ward: 'Ward 45 Tipper Crew',
    desc: 'Run active route stops, verify segregation (+20 pts), clear hotspots.',
    icon: Truck,
    badgeCls: 'bg-[#FEF3C7] text-[#D97706] border-amber-200',
  },
  {
    role: 'Municipal Admin',
    name: 'Rajesh Sharma',
    email: 'admin@kachrabazar.in',
    ward: 'BMC Command Cell',
    desc: 'Ward analytics, dispatch pickups, build routes & fulfill coupons.',
    icon: ShieldCheck,
    badgeCls: 'bg-[#0B3B2E] text-white border-[#0B3B2E]',
  },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, loading } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const routeAfterLogin = (user) => {
    if (user.role === 'admin') navigate('/admin');
    else if (user.role === 'worker') navigate('/worker');
    else navigate('/dashboard');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await login(email.trim(), password);
      toast.success(`Welcome back, ${user.name}`);
      routeAfterLogin(user);
    } catch {
      // handled by axios interceptor toast
    }
  };

  const handleDemoLogin = async (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Demo@1234');
    try {
      const user = await login(demoEmail, 'Demo@1234');
      toast.success(`Signed in as ${user.name} (${user.role})`);
      routeAfterLogin(user);
    } catch {
      // handled by interceptor
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF8] dark:bg-[#0B1410]">
      <PublicNavbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sign-In Form */}
          <div className="lg:col-span-6 kb-card p-7 sm:p-8">
            <h1 className="font-heading font-extrabold text-2xl text-[#0F172A] dark:text-white">
              Sign in to Kachara Bazar
            </h1>
            <p className="text-sm text-[#475569] dark:text-slate-400 mt-1">
              Access your Bhopal citizen, sanitation crew, or BMC admin workspace.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@kachrabazar.in"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 text-white font-semibold text-sm transition flex items-center justify-center gap-2"
              >
                {loading ? 'Signing in...' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="mt-6 text-xs text-center text-[#475569] dark:text-slate-400">
              New Bhopal resident?{' '}
              <Link
                to="/register"
                className="font-semibold text-[#15803D] hover:underline"
              >
                Create a Citizen Account
              </Link>
            </p>
          </div>

          {/* Instant Demo Access Cards */}
          <div className="lg:col-span-6 space-y-4">
            <div className="px-1">
              <h2 className="font-heading font-bold text-lg text-[#0F172A] dark:text-white">
                Instant Demo Access
              </h2>
              <p className="text-xs text-[#475569] dark:text-slate-400 mt-0.5">
                1-click sign-in with pre-seeded Bhopal pilot accounts (Password:{' '}
                <code className="font-mono font-semibold text-[#0B3B2E] dark:text-emerald-400">
                  Demo@1234
                </code>
                ).
              </p>
            </div>

            <div className="space-y-3">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                return (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={loading}
                    onClick={() => handleDemoLogin(acc.email)}
                    className="w-full text-left kb-card p-4 hover:border-[#15803D] hover:shadow-elevated transition group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#F1F5F2] dark:bg-[#192820] text-[#0B3B2E] dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-heading font-bold text-sm text-[#0F172A] dark:text-white">
                              {acc.name}
                            </span>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${acc.badgeCls}`}
                            >
                              {acc.role}
                            </span>
                          </div>
                          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 font-mono">
                            {acc.email} · {acc.ward}
                          </p>
                          <p className="text-xs text-[#475569] dark:text-slate-300 mt-1.5">
                            {acc.desc}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#64748B] group-hover:text-[#15803D] group-hover:translate-x-0.5 transition shrink-0 mt-1" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
