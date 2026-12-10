import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { PublicNavbar } from '../../components/Layout/PublicNavbar';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../services/api';

const FALLBACK_WARDS = [
  { _id: '', name: 'Arera Colony (Ward 45)', code: 'BPL-W45' },
  { _id: '', name: 'MP Nagar (Ward 43)', code: 'BPL-W43' },
  { _id: '', name: 'Kolar Road (Ward 81)', code: 'BPL-W81' },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, loading } = useAuthStore();

  const [wards, setWards] = useState([]);
  const [loadingWards, setLoadingWards] = useState(true);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    ward: '',
    address: '',
    password: '',
  });

  useEffect(() => {
    api
      .get('/public/wards', { silent: true })
      .then((res) => {
        const list = res.data.wards || [];
        setWards(list);
        if (list.length > 0) {
          setForm((f) => ({ ...f, ward: list[0]._id }));
        }
      })
      .catch(() => {
        setWards(FALLBACK_WARDS);
      })
      .finally(() => setLoadingWards(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (!payload.ward) delete payload.ward;
      const user = await register(payload);
      toast.success(`Welcome to Kachara Bazar, ${user.name}!`);
      navigate('/dashboard');
    } catch {
      // handled by axios toast
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF8] dark:bg-[#0B1410]">
      <PublicNavbar />

      <main className="flex-1 max-w-xl mx-auto w-full px-4 sm:px-6 py-10">
        <div className="kb-card p-7 sm:p-8">
          <h1 className="font-heading font-extrabold text-2xl text-[#0F172A] dark:text-white">
            Join Bhopal Citizen Pilot
          </h1>
          <p className="text-sm text-[#475569] dark:text-slate-400 mt-1">
            Schedule doorstep segregated pickups and earn redeemable Eco-Points.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Aarav Verma"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="9826012345"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="aarav@example.in"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
                Bhopal Pilot Ward
              </label>
              <select
                value={form.ward}
                onChange={(e) => setForm({ ...form, ward: e.target.value })}
                disabled={loadingWards}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              >
                {loadingWards ? (
                  <option value="">Loading Bhopal wards...</option>
                ) : (
                  wards.map((w) => (
                    <option key={w.code || w.name} value={w._id}>
                      {w.name}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
                Household Address
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="House / Sector / Landmark in Bhopal"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
                Password (min. 6 characters)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Create a strong password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 text-white font-semibold text-sm transition flex items-center justify-center gap-2"
            >
              {loading ? 'Creating account...' : 'Create Citizen Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-5 text-xs text-center text-[#475569] dark:text-slate-400">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-[#15803D] hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
