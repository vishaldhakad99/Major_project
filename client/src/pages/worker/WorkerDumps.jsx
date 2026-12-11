import { useEffect, useState } from 'react';
import { CheckCircle2, UploadCloud, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/UI/PageHeader';
import { StatusBadge } from '../../components/UI/StatusBadge';
import { Modal } from '../../components/UI/Modal';
import { TableSkeleton } from '../../components/UI/Skeleton';
import { EmptyState } from '../../components/UI/EmptyState';
import api from '../../services/api';

export default function WorkerDumps() {
  const [dumps, setDumps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clearTarget, setClearTarget] = useState(null);
  const [notes, setNotes] = useState('');
  const [photoAfter, setPhotoAfter] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadDumps = () => {
    setLoading(true);
    api
      .get('/dumps', { silent: true })
      .then((res) => setDumps(res.data.dumps || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDumps();
  }, []);

  const handleClearSubmit = async (e) => {
    e.preventDefault();
    if (!clearTarget) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('clearanceNotes', notes || 'Cleared and sanitized by BMC crew.');
      if (photoAfter) fd.append('photoAfter', photoAfter);

      await api.patch(`/dumps/${clearTarget._id}/clear`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Hotspot marked cleared! Reporter credited +30 Eco-Points.');
      setClearTarget(null);
      setNotes('');
      setPhotoAfter(null);
      loadDumps();
    } catch {
      // handled by interceptor
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dump Hotspot Clearance"
        subtitle="Clear assigned Bhopal hotspots with after-clearance proof. Automatically credits +30 bonus points to citizen reporters."
      />

      {loading ? (
        <TableSkeleton rows={4} />
      ) : dumps.length === 0 ? (
        <EmptyState
          icon={AlertTriangle}
          title="No dump hotspots in your queue"
          description="Assigned or ward-level hotspots will appear here for clearance."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dumps.map((d) => (
            <div key={d._id} className="kb-card p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-[#0B3B2E] dark:text-emerald-400">
                      {d.ward?.name || 'Bhopal'}
                    </span>
                    <h3 className="font-heading font-bold text-sm text-[#0F172A] dark:text-white mt-0.5">
                      {d.address}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <StatusBadge status={d.severity} />
                    <StatusBadge status={d.status} />
                  </div>
                </div>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  {d.description}
                </p>
              </div>

              {d.status !== 'cleared' ? (
                <button
                  type="button"
                  onClick={() => setClearTarget(d)}
                  className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Mark Cleared & Upload Proof
                </button>
              ) : (
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-xs text-[#15803D] dark:text-emerald-300 font-medium">
                  Cleared {d.clearanceNotes ? `· ${d.clearanceNotes}` : ''}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(clearTarget)}
        onClose={() => setClearTarget(null)}
        title="Confirm Hotspot Clearance"
        subtitle={clearTarget?.address}
      >
        <form onSubmit={handleClearSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
              Clearance Notes
            </label>
            <textarea
              rows={3}
              required
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Cleared 60kg mixed waste, swept area and applied disinfectant..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white"
            />
          </div>

          <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#253A2F] cursor-pointer text-xs text-[#475569] dark:text-slate-300">
            <UploadCloud className="w-4 h-4 text-[#15803D]" />
            <span>
              {photoAfter
                ? photoAfter.name
                : 'Upload after-clearance photo proof (optional)'}
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setPhotoAfter(e.target.files?.[0] || null)}
            />
          </label>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold"
          >
            {busy ? 'Completing...' : 'Mark Cleared (+30 pts to Reporter)'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
