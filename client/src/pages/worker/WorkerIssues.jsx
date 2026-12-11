import { useEffect, useState } from 'react';
import { Wrench, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/UI/PageHeader';
import { StatusBadge } from '../../components/UI/StatusBadge';
import { TableSkeleton } from '../../components/UI/Skeleton';
import api from '../../services/api';

const CATEGORIES = [
  { id: 'roadblock', label: 'Roadblock / Construction Detour' },
  { id: 'breakdown', label: 'Vehicle Breakdown' },
  { id: 'overflowing_bin', label: 'Overflowing Secondary Bin' },
  { id: 'safety', label: 'Safety / Hazardous Spill' },
  { id: 'other', label: 'Other Field Issue' },
];

export default function WorkerIssues() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('roadblock');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);

  const loadIssues = () => {
    setLoading(true);
    api
      .get('/issues', { silent: true })
      .then((res) => setIssues(res.data.issues || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadIssues();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/issues', { category, description });
      toast.success('Field issue sent to BMC Admin');
      setDescription('');
      loadIssues();
    } catch {
      // handled by interceptor
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Report Field Issue"
        subtitle="Alert BMC Ward Command about roadblocks, vehicle faults, or overflowing transfer points."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 kb-card p-6 space-y-4 h-fit"
        >
          <h2 className="font-heading font-bold text-base text-[#0F172A] dark:text-white flex items-center gap-2">
            <Wrench className="w-4 h-4 text-[#D97706]" />
            Submit Issue Ticket
          </h2>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
              Issue Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
              Details & Location
            </label>
            <textarea
              rows={4}
              required
              minLength={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue and affected Bhopal street or sector..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0B3B2E] hover:bg-[#134E3E] text-white text-sm font-semibold"
          >
            <Send className="w-4 h-4" />
            {busy ? 'Sending...' : 'Send to Admin'}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-heading font-bold text-base text-[#0F172A] dark:text-white">
            My Submitted Issues
          </h2>
          {loading ? (
            <TableSkeleton rows={4} />
          ) : issues.length === 0 ? (
            <div className="kb-card p-8 text-center text-xs text-[#64748B]">
              No field issues submitted yet.
            </div>
          ) : (
            <div className="space-y-3">
              {issues.map((iss) => (
                <div key={iss._id} className="kb-card p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0B3B2E] dark:text-emerald-400">
                      {iss.category?.replace(/_/g, ' ')}
                    </span>
                    <StatusBadge status={iss.status} />
                  </div>
                  <p className="text-sm text-[#0F172A] dark:text-white">
                    {iss.description}
                  </p>
                  {iss.adminNotes && (
                    <p className="text-xs text-[#15803D] bg-emerald-50 dark:bg-emerald-950/40 p-2.5 rounded-xl">
                      Admin Note: {iss.adminNotes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
