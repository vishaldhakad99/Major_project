import { useEffect, useState } from 'react';
import { Gift, Coins, Copy, Check, Ticket } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/UI/PageHeader';
import { StatusBadge } from '../../components/UI/StatusBadge';
import { Modal } from '../../components/UI/Modal';
import { CardSkeleton } from '../../components/UI/Skeleton';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../services/api';

const CATEGORIES = ['all', 'utilities', 'goods', 'vouchers', 'groceries'];

export default function RewardsBazar() {
  const { user, refreshBalance } = useAuthStore();
  const [rewards, setRewards] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [redeemingId, setRedeemingId] = useState(null);
  const [couponModal, setCouponModal] = useState(null);
  const [copied, setCopied] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [rewRes, redRes] = await Promise.all([
        api.get(`/rewards?category=${category}`, { silent: true }),
        api.get('/rewards/redemptions/me', { silent: true }),
      ]);
      setRewards(rewRes.data.rewards || []);
      setRedemptions(redRes.data.redemptions || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [category]);

  const handleRedeem = async (reward) => {
    setRedeemingId(reward._id);
    try {
      const res = await api.post(`/rewards/${reward._id}/redeem`);
      setCouponModal(res.data.redemption);
      await refreshBalance();
      await loadData();
      toast.success('Coupon issued! Check your code.');
    } catch {
      // handled by interceptor
    } finally {
      setRedeemingId(null);
    }
  };

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success('Coupon code copied');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Copy failed');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Circular Rewards Bazar"
        subtitle="Redeem your verified Eco-Points for Bhopal civic rebates, compost, transit passes, and organic groceries."
        actions={
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FEF3C7] text-[#D97706] border border-amber-200 text-sm font-bold tabular-nums">
            <Coins className="w-4 h-4" />
            Balance: {user?.ecoBalance ?? 0} pts
          </div>
        }
      />

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition ${
              category === c
                ? 'bg-[#0B3B2E] text-white'
                : 'bg-white dark:bg-[#111C17] border border-[#E2E8F0] dark:border-[#1E2E26] text-[#475569] dark:text-slate-300'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {rewards.map((r) => {
            const affordable = (user?.ecoBalance ?? 0) >= r.pointsCost;
            const inStock = r.stock > 0;
            return (
              <div
                key={r._id}
                className="kb-card p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F1F5F2] dark:bg-[#192820] text-[#0B3B2E] dark:text-emerald-300">
                      {r.category}
                    </span>
                    <span className="text-xs text-[#64748B] tabular-nums">
                      Stock: {r.stock}
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-base text-[#0F172A] dark:text-white">
                    {r.title}
                  </h3>
                  <p className="text-xs text-[#475569] dark:text-slate-400 leading-relaxed">
                    {r.description}
                  </p>
                  <p className="text-[11px] font-medium text-[#64748B]">
                    Partner: {r.partnerName}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E2E26] flex items-center justify-between gap-3">
                  <span className="font-heading font-extrabold text-lg text-[#D97706] tabular-nums">
                    {r.pointsCost} pts
                  </span>
                  <button
                    type="button"
                    disabled={!affordable || !inStock || redeemingId === r._id}
                    onClick={() => handleRedeem(r)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-500 text-white text-xs font-semibold transition"
                  >
                    <Gift className="w-3.5 h-3.5" />
                    {redeemingId === r._id
                      ? 'Issuing...'
                      : !inStock
                      ? 'Out of Stock'
                      : !affordable
                      ? 'Need More Pts'
                      : 'Redeem'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Issued Coupons Section */}
      <div className="kb-card p-6 space-y-4">
        <h2 className="font-heading font-bold text-lg text-[#0F172A] dark:text-white flex items-center gap-2">
          <Ticket className="w-5 h-5 text-[#D97706]" />
          My Issued Coupons
        </h2>
        {redemptions.length === 0 ? (
          <p className="text-xs text-[#64748B]">
            No rewards redeemed yet. Pick an item above to generate your coupon code.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {redemptions.map((red) => (
              <div
                key={red._id}
                className="p-4 rounded-xl bg-[#F8FAF8] dark:bg-[#16231D] border border-[#E2E8F0] dark:border-[#1E2E26] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0F172A] dark:text-white truncate">
                    {red.reward?.title || 'Circular Reward'}
                  </p>
                  <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
                    Code:{' '}
                    <span className="font-mono font-bold text-[#0B3B2E] dark:text-emerald-400">
                      {red.couponCode}
                    </span>{' '}
                    · {red.pointsSpent} pts
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={red.status} />
                  <button
                    type="button"
                    onClick={() => copyCode(red.couponCode)}
                    className="p-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#1E2E26] hover:bg-white dark:hover:bg-[#111C17]"
                    aria-label="Copy coupon code"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Redemption Coupon Modal */}
      <Modal
        open={Boolean(couponModal)}
        onClose={() => setCouponModal(null)}
        title="Eco-Reward Coupon Issued"
        subtitle="Present this unique code at the Bhopal partner counter or ward facilitation center."
      >
        {couponModal && (
          <div className="space-y-4 text-center">
            <div className="p-5 rounded-2xl bg-[#FEF3C7] border border-amber-200 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D97706]">
                {couponModal.reward?.partnerName}
              </p>
              <p className="font-mono font-extrabold text-3xl text-[#0B3B2E] tracking-wider">
                {couponModal.couponCode}
              </p>
              <p className="text-xs text-amber-900">
                {couponModal.reward?.title}
              </p>
            </div>

            <button
              type="button"
              onClick={() => copyCode(couponModal.couponCode)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0B3B2E] text-white text-sm font-semibold"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied to Clipboard' : 'Copy Coupon Code'}
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
