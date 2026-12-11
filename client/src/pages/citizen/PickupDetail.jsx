import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Star, XCircle, Truck, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/UI/PageHeader';
import { StatusBadge } from '../../components/UI/StatusBadge';
import { CardSkeleton } from '../../components/UI/Skeleton';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../services/api';

const TIMELINE = ['pending', 'assigned', 'on_the_way', 'collected', 'verified'];

export default function PickupDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshBalance } = useAuthStore();

  const [pickup, setPickup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);

  const loadPickup = () => {
    setLoading(true);
    api
      .get(`/pickups/${id}`)
      .then((res) => setPickup(res.data.pickup))
      .catch(() => navigate('/dashboard/pickups'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPickup();
  }, [id]);

  const handleCancel = async () => {
    setBusy(true);
    try {
      const res = await api.patch(`/pickups/${id}/cancel`);
      setPickup(res.data.pickup);
      toast.success('Pickup request cancelled');
    } catch {
      // handled by interceptor
    } finally {
      setBusy(false);
    }
  };

  const handleRate = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.post(`/pickups/${id}/rate`, { rating, feedback });
      setPickup((p) => ({
        ...p,
        rating: res.data.pickup.rating,
        feedback: res.data.pickup.feedback,
      }));
      await refreshBalance();
      toast.success(
        res.data.bonusAwarded
          ? `Thank you! +${res.data.bonusAwarded} Eco-Points credited.`
          : 'Feedback submitted!'
      );
    } catch {
      // handled by interceptor
    } finally {
      setBusy(false);
    }
  };

  if (loading || !pickup) return <CardSkeleton lines={5} />;

  const activeIdx = TIMELINE.indexOf(pickup.status);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        to="/dashboard/pickups"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0F172A] dark:text-slate-400"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to My Pickups
      </Link>

      <PageHeader
        title={`${pickup.wasteType.toUpperCase()} Pickup`}
        subtitle={`${pickup.ward?.name || 'Bhopal'} · ${pickup.address}`}
        actions={<StatusBadge status={pickup.status} />}
      />

      {/* Status Timeline */}
      {pickup.status !== 'cancelled' && pickup.status !== 'missed' && (
        <div className="kb-card p-6">
          <h2 className="font-heading font-bold text-sm text-[#0F172A] dark:text-white mb-4">
            Collection Progress
          </h2>
          <div className="grid grid-cols-5 gap-2">
            {TIMELINE.map((step, idx) => {
              const reached = activeIdx >= idx;
              return (
                <div key={step} className="text-center space-y-2">
                  <div
                    className={`mx-auto w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                      reached
                        ? 'bg-[#15803D] text-white'
                        : 'bg-[#F1F5F2] dark:bg-[#192820] text-[#64748B]'
                    }`}
                  >
                    {reached ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                  <p className="text-[11px] font-medium capitalize text-[#475569] dark:text-slate-300">
                    {step.replace(/_/g, ' ')}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Details Card */}
      <div className="kb-card p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-[#64748B]">Time Slot</p>
            <p className="font-semibold text-[#0F172A] dark:text-white mt-0.5">
              {pickup.slot}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Estimated Weight</p>
            <p className="font-semibold text-[#0F172A] dark:text-white mt-0.5 tabular-nums">
              {pickup.estimatedWeightKg} kg
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Assigned Worker</p>
            <p className="font-semibold text-[#0F172A] dark:text-white mt-0.5 inline-flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#15803D]" />
              {pickup.assignedWorker?.name || 'Awaiting Ward Dispatch'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Assigned Vehicle</p>
            <p className="font-semibold text-[#0F172A] dark:text-white mt-0.5 inline-flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#0B3B2E]" />
              {pickup.assignedVehicle?.regNumber || 'Pending assignment'}
            </p>
          </div>
        </div>

        {pickup.segregation && (
          <div className="p-4 rounded-xl bg-[#F1F5F2] dark:bg-[#16231D] flex items-center justify-between">
            <div>
              <p className="text-xs text-[#64748B]">Segregation Audit</p>
              <p className="text-sm font-bold capitalize text-[#0F172A] dark:text-white">
                {pickup.segregation} Segregation
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#FEF3C7] text-[#D97706] text-xs font-bold tabular-nums">
              +{pickup.pointsAwarded} Eco-Points
            </span>
          </div>
        )}

        {pickup.status === 'pending' && (
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              disabled={busy}
              onClick={handleCancel}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 bg-[#FEE2E2] text-[#DC2626] text-xs font-semibold hover:bg-red-200/70 transition"
            >
              <XCircle className="w-4 h-4" />
              Cancel Pending Pickup
            </button>
          </div>
        )}
      </div>

      {/* Citizen Rating & Feedback (+5 Bonus Points) */}
      {pickup.status === 'verified' && !pickup.rating && (
        <form onSubmit={handleRate} className="kb-card p-6 space-y-4">
          <div>
            <h3 className="font-heading font-bold text-base text-[#0F172A] dark:text-white">
              Rate This Pickup (+5 Bonus Eco-Points)
            </h3>
            <p className="text-xs text-[#475569] dark:text-slate-400">
              Share quick feedback on crew punctuality and cleanliness.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className={`p-2 rounded-xl border transition ${
                  rating >= star
                    ? 'bg-[#FEF3C7] border-amber-300 text-[#D97706]'
                    : 'border-[#E2E8F0] text-[#94A3B8]'
                }`}
              >
                <Star className="w-5 h-5 fill-current" />
              </button>
            ))}
          </div>

          <textarea
            rows={2}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Optional note for Bhopal Municipal Corporation..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white"
          />

          <button
            type="submit"
            disabled={busy}
            className="px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition"
          >
            {busy ? 'Submitting...' : 'Submit Rating (+5 pts)'}
          </button>
        </form>
      )}

      {pickup.rating && (
        <div className="kb-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#64748B]">Your Rating</p>
            <p className="text-sm font-semibold text-[#0F172A] dark:text-white mt-0.5">
              {pickup.feedback || 'Rated collection service'}
            </p>
          </div>
          <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FEF3C7] text-[#D97706] text-xs font-bold">
            <Star className="w-3.5 h-3.5 fill-current" />
            {pickup.rating}/5
          </div>
        </div>
      )}
    </div>
  );
}
