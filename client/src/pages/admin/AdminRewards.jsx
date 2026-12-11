import { useEffect, useState } from 'react';
import { Plus, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/UI/PageHeader';
import { StatusBadge } from '../../components/UI/StatusBadge';
import { Modal } from '../../components/UI/Modal';
import api from '../../services/api';

export default function AdminRewards() {
  const [rewards, setRewards] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'utilities',
    pointsCost: 100,
    stock: 50,
    partnerName: '',
  });

  const loadData = () => {
    Promise.all([
      api.get('/rewards?includeInactive=true', { silent: true }),
      api.get('/rewards/redemptions', { silent: true }),
    ]).then(([rwRes, rdRes]) => {
      setRewards(rwRes.data.rewards || []);
      setRedemptions(rdRes.data.redemptions || []);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/rewards', form);
      toast.success('Reward item added');
      setOpen(false);
      setForm({
        title: '',
        description: '',
        category: 'utilities',
        pointsCost: 100,
        stock: 50,
        partnerName: '',
      });
      loadData();
    } catch {
      // handled by axios interceptor
    }
  };

  const toggleActive = async (r) => {
    try {
      await api.patch(`/rewards/${r._id}`, { isActive: !r.isActive });
      toast.success('Reward visibility updated');
      loadData();
    } catch {
      // handled by axios interceptor
    }
  };

  const fulfillCoupon = async (id) => {
    try {
      await api.patch(`/rewards/redemptions/${id}/fulfill`, { status: 'fulfilled' });
      toast.success('Coupon marked fulfilled');
      loadData();
    } catch {
      // handled by axios interceptor
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rewards Catalog & Coupon Fulfillment"
        subtitle="Manage circular partner rewards and verify citizen coupon redemptions."
        actions={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add Reward
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rewards.map((r) => (
          <div key={r._id} className="kb-card p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase text-[#64748B]">
                {r.category}
              </span>
              <button
                type="button"
                onClick={() => toggleActive(r)}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  r.isActive
                    ? 'bg-emerald-50 text-[#15803D]'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {r.isActive ? 'Active' : 'Paused'}
              </button>
            </div>
            <h3 className="font-heading font-bold text-sm text-[#0F172A] dark:text-white">
              {r.title}
            </h3>
            <p className="text-xs text-[#64748B]">{r.partnerName}</p>
            <div className="flex items-center justify-between text-xs pt-2 border-t border-[#E2E8F0] dark:border-[#1E2E26]">
              <span className="font-bold text-[#D97706] tabular-nums">
                {r.pointsCost} pts
              </span>
              <span className="text-[#475569] tabular-nums">Stock: {r.stock}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Citizen Redemptions Table */}
      <div className="kb-card p-5 space-y-3">
        <h2 className="font-heading font-bold text-base text-[#0F172A] dark:text-white">
          Citizen Coupon Redemptions
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F1F5F2] dark:bg-[#16231D] uppercase text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Coupon</th>
                <th className="px-4 py-3">Citizen</th>
                <th className="px-4 py-3">Reward</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E2E26]">
              {redemptions.map((red) => (
                <tr key={red._id}>
                  <td className="px-4 py-3 font-mono font-bold text-[#0B3B2E] dark:text-emerald-400">
                    {red.couponCode}
                  </td>
                  <td className="px-4 py-3">{red.user?.name}</td>
                  <td className="px-4 py-3">{red.reward?.title}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={red.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    {red.status === 'issued' && (
                      <button
                        type="button"
                        onClick={() => fulfillCoupon(red._id)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#15803D] text-white font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Fulfill
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Circular Reward">
        <form onSubmit={handleCreate} className="space-y-3">
          <input
            type="text"
            required
            placeholder="Reward Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
          />
          <input
            type="text"
            required
            placeholder="Partner Name (e.g., BMC / BCLL)"
            value={form.partnerName}
            onChange={(e) => setForm({ ...form, partnerName: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
          />
          <textarea
            rows={2}
            required
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
          />
          <div className="grid grid-cols-3 gap-2">
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-2.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-xs"
            >
              <option value="utilities">Utilities</option>
              <option value="goods">Goods</option>
              <option value="vouchers">Vouchers</option>
              <option value="groceries">Groceries</option>
            </select>
            <input
              type="number"
              min="1"
              value={form.pointsCost}
              onChange={(e) => setForm({ ...form, pointsCost: e.target.value })}
              placeholder="Points"
              className="px-2.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-xs"
            />
            <input
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              placeholder="Stock"
              className="px-2.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-xs"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-semibold"
          >
            Publish Reward
          </button>
        </form>
      </Modal>
    </div>
  );
}
