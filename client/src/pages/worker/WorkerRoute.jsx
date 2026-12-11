import { useEffect, useState } from 'react';
import { Play, CheckCircle2, ShieldCheck, UploadCloud, SkipForward, Navigation } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/UI/PageHeader';
import { LiveFleetMap } from '../../components/Map/LiveFleetMap';
import { StatusBadge } from '../../components/UI/StatusBadge';
import { Modal } from '../../components/UI/Modal';
import { CardSkeleton } from '../../components/UI/Skeleton';
import { EmptyState } from '../../components/UI/EmptyState';
import api from '../../services/api';

export default function WorkerRoute() {
  const [routes, setRoutes] = useState([]);
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifyTarget, setVerifyTarget] = useState(null);
  const [segregation, setSegregation] = useState('correct');
  const [verifyPhoto, setVerifyPhoto] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [rRes, pRes] = await Promise.all([
        api.get('/routes', { silent: true }),
        api.get('/pickups', { silent: true }),
      ]);
      setRoutes(rRes.data.routes || []);
      setPickups(pRes.data.pickups || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStartRoute = async (routeId) => {
    setBusy(true);
    try {
      await api.patch(`/routes/${routeId}/start`);
      toast.success('Route started! Live telemetry active.');
      await loadData();
    } catch {
      // handled by interceptor
    } finally {
      setBusy(false);
    }
  };

  const handleStopStatus = async (routeId, stopId, status) => {
    setBusy(true);
    try {
      await api.patch(`/routes/${routeId}/stops/${stopId}`, { status });
      toast.success(`Stop marked ${status}`);
      await loadData();
    } catch {
      // handled by interceptor
    } finally {
      setBusy(false);
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (!verifyTarget) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('segregation', segregation);
      if (verifyPhoto) fd.append('verificationPhoto', verifyPhoto);

      const res = await api.patch(`/pickups/${verifyTarget._id}/verify`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(
        `Verified! Citizen credited +${res.data.pointsAwarded} Eco-Points.`
      );
      setVerifyTarget(null);
      setVerifyPhoto(null);
      await loadData();
    } catch {
      // handled by interceptor
    } finally {
      setBusy(false);
    }
  };

  const activeRoute =
    routes.find((r) => r.status === 'in_progress') ||
    routes.find((r) => r.status === 'scheduled') ||
    routes[0];

  const vehiclesOnMap = activeRoute?.vehicle ? [activeRoute.vehicle] : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Active Route & Segregation Verification"
        subtitle="Start your ward loop, update doorstep stop progress, and verify citizen waste segregation."
      />

      {loading ? (
        <CardSkeleton lines={6} />
      ) : !activeRoute ? (
        <EmptyState
          icon={Navigation}
          title="No routes assigned"
          description="When BMC Admin dispatches a collection loop to you, it will appear here with stop coordinates."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="kb-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-heading font-bold text-lg text-[#0F172A] dark:text-white">
                    {activeRoute.name}
                  </h2>
                  <StatusBadge status={activeRoute.status} />
                </div>
                <p className="text-xs text-[#64748B] mt-1">
                  {activeRoute.ward?.name} · Vehicle:{' '}
                  {activeRoute.vehicle?.regNumber || 'N/A'}
                </p>
              </div>
              {activeRoute.status === 'scheduled' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleStartRoute(activeRoute._id)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition"
                >
                  <Play className="w-4 h-4" />
                  Start Route
                </button>
              )}
            </div>

            <LiveFleetMap
              vehicles={vehiclesOnMap}
              routes={[activeRoute]}
              height="360px"
            />

            {/* Direct Assigned Pickups Verification List */}
            <div className="kb-card p-5 space-y-3">
              <h3 className="font-heading font-bold text-base text-[#0F172A] dark:text-white">
                Assigned Doorstep Pickups
              </h3>
              {pickups.length === 0 ? (
                <p className="text-xs text-[#64748B]">No pickups assigned directly.</p>
              ) : (
                <div className="space-y-2.5">
                  {pickups.map((p) => (
                    <div
                      key={p._id}
                      className="p-3.5 rounded-xl bg-[#F8FAF8] dark:bg-[#16231D] border border-[#E2E8F0] dark:border-[#1E2E26] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold uppercase text-[#0B3B2E] dark:text-emerald-400">
                            {p.wasteType}
                          </span>
                          <StatusBadge status={p.status} />
                        </div>
                        <p className="text-sm font-medium text-[#0F172A] dark:text-white mt-0.5">
                          {p.address}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          Citizen: {p.citizen?.name} · {p.slot}
                        </p>
                      </div>
                      {p.status !== 'verified' && p.status !== 'cancelled' && (
                        <button
                          type="button"
                          onClick={() => {
                            setSegregation('correct');
                            setVerifyTarget(p);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B3B2E] hover:bg-[#134E3E] text-white text-xs font-semibold shrink-0"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Verify Segregation
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Step-by-step Stop List */}
          <div className="lg:col-span-5 kb-card p-5 space-y-4 h-fit">
            <h3 className="font-heading font-bold text-base text-[#0F172A] dark:text-white">
              Route Stops ({activeRoute.stops?.length || 0})
            </h3>
            <div className="space-y-3">
              {(activeRoute.stops || []).map((stop) => (
                <div
                  key={stop._id}
                  className="p-4 rounded-xl bg-[#F8FAF8] dark:bg-[#16231D] border border-[#E2E8F0] dark:border-[#1E2E26] space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold text-[#64748B]">
                        STOP #{stop.order}
                      </span>
                      <p className="text-sm font-semibold text-[#0F172A] dark:text-white mt-0.5">
                        {stop.address}
                      </p>
                    </div>
                    <StatusBadge status={stop.status} />
                  </div>

                  {stop.status !== 'completed' && stop.status !== 'skipped' && (
                    <div className="flex flex-wrap items-center gap-2">
                      {stop.status === 'pending' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            handleStopStatus(activeRoute._id, stop._id, 'reached')
                          }
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                        >
                          Mark Reached
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          handleStopStatus(activeRoute._id, stop._id, 'completed')
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Complete
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          handleStopStatus(activeRoute._id, stop._id, 'skipped')
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#253A2F] text-xs font-semibold text-[#64748B]"
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                        Skip
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Segregation Verification Modal */}
      <Modal
        open={Boolean(verifyTarget)}
        onClose={() => setVerifyTarget(null)}
        title="Verify Citizen Waste Segregation"
        subtitle={verifyTarget?.address}
      >
        <form onSubmit={handleVerifySubmit} className="space-y-4">
          <div className="space-y-2">
            {[
              {
                val: 'correct',
                label: 'Correct Segregation (+20 Eco-Points)',
                desc: 'Wet, dry, or recyclable waste cleanly separated at source.',
              },
              {
                val: 'partial',
                label: 'Partial Segregation (+10 Eco-Points)',
                desc: 'Mostly separated with minor contamination.',
              },
              {
                val: 'none',
                label: 'Mixed / No Segregation (0 Points)',
                desc: 'Unsegregated mixed waste handed over.',
              },
            ].map((opt) => (
              <label
                key={opt.val}
                className={`block p-3.5 rounded-xl border cursor-pointer transition ${
                  segregation === opt.val
                    ? 'border-[#15803D] bg-emerald-50/70 dark:bg-emerald-950/40'
                    : 'border-[#E2E8F0] dark:border-[#1E2E26]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="segregation"
                    value={opt.val}
                    checked={segregation === opt.val}
                    onChange={(e) => setSegregation(e.target.value)}
                    className="text-[#15803D] focus:ring-[#15803D]"
                  />
                  <div>
                    <p className="text-xs font-bold text-[#0F172A] dark:text-white">
                      {opt.label}
                    </p>
                    <p className="text-[11px] text-[#64748B]">{opt.desc}</p>
                  </div>
                </div>
              </label>
            ))}
          </div>

          <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#253A2F] cursor-pointer text-xs text-[#475569] dark:text-slate-300">
            <UploadCloud className="w-4 h-4 text-[#15803D]" />
            <span>
              {verifyPhoto
                ? verifyPhoto.name
                : 'Attach verification photo (optional)'}
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setVerifyPhoto(e.target.files?.[0] || null)}
            />
          </label>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold"
          >
            {busy ? 'Verifying...' : 'Confirm & Credit Eco-Points'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
