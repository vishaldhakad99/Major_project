import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/UI/PageHeader';
import { StatusBadge } from '../../components/UI/StatusBadge';
import { Modal } from '../../components/UI/Modal';
import api from '../../services/api';

export default function AdminIssues() {
  const [issues, setIssues] = useState([]);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState('investigating');
  const [adminNotes, setAdminNotes] = useState('');

  const loadIssues = () => {
    api.get('/issues', { silent: true }).then((res) => setIssues(res.data.issues || []));
  };

  useEffect(() => {
    loadIssues();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await api.patch(`/issues/${selected._id}`, { status, adminNotes });
      toast.success('Field issue updated');
      setSelected(null);
      loadIssues();
    } catch {
      // handled by axios interceptor
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Worker Field Issues"
        subtitle="Investigate and resolve roadblocks, breakdowns, and operational alerts reported by field crews."
      />

      <div className="space-y-3">
        {issues.map((iss) => (
          <div key={iss._id} className="kb-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase text-[#0B3B2E] dark:text-emerald-400">
                  {iss.category.replace(/_/g, ' ')}
                </span>
                <span className="text-xs text-[#64748B]">
                  · {iss.reporter?.name} ({iss.ward?.code || 'Bhopal'})
                </span>
                <StatusBadge status={iss.status} />
              </div>
              <p className="text-sm text-[#0F172A] dark:text-white">
                {iss.description}
              </p>
              {iss.adminNotes && (
                <p className="text-xs text-[#15803D]">Note: {iss.adminNotes}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setSelected(iss);
                setStatus(iss.status);
                setAdminNotes(iss.adminNotes || '');
              }}
              className="px-4 py-2 rounded-xl bg-[#0B3B2E] text-white text-xs font-semibold shrink-0"
            >
              Update Status
            </button>
          </div>
        ))}
      </div>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Update Field Issue">
        <form onSubmit={handleUpdate} className="space-y-4">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
          >
            <option value="open">Open</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
          </select>
          <textarea
            rows={3}
            placeholder="Resolution notes for crew..."
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-semibold"
          >
            Save Update
          </button>
        </form>
      </Modal>
    </div>
  );
}
