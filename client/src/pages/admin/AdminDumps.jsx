import { useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/UI/PageHeader';
import { HotspotMap } from '../../components/Map/HotspotMap';
import { StatusBadge } from '../../components/UI/StatusBadge';
import { Modal } from '../../components/UI/Modal';
import { TableSkeleton } from '../../components/UI/Skeleton';
import api from '../../services/api';

export default function AdminDumps() {
  const [dumps, setDumps] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assignTarget, setAssignTarget] = useState(null);
  const [workerId, setWorkerId] = useState('');

  const loadData = () => {
    setLoading(true);
    Promise.all([
      api.get('/dumps', { silent: true }),
      api.get('/admin/users?role=worker', { silent: true }),
    ])
      .then(([dRes, wRes]) => {
        setDumps(dRes.data.dumps || []);
        const wList = wRes.data.users || [];
        setWorkers(wList);
        if (wList[0]) setWorkerId(wList[0]._id);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!assignTarget) return;
    try {
      await api.patch(`/dumps/${assignTarget._id}/assign`, {
        assignedWorker: workerId,
      });
      toast.success('Clearance worker assigned');
      setAssignTarget(null);
      loadData();
    } catch {
      // handled by axios interceptor
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dump Hotspot Operations"
        subtitle="Monitor open garbage dumps across Bhopal wards and assign rapid clearance teams."
      />

      <HotspotMap dumps={dumps} height="340px" />

      {loading ? (
        <TableSkeleton rows={5} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dumps.map((d) => (
            <div key={d._id} className="kb-card p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold text-[#0B3B2E] dark:text-emerald-400">
                    {d.ward?.name} · Reporter: {d.reporter?.name}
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
              <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] dark:border-[#1E2E26] text-xs">
                <span className="text-[#64748B]">
                  Crew: {d.assignedWorker?.name || 'Unassigned'}
                </span>
                {d.status !== 'cleared' && (
                  <button
                    type="button"
                    onClick={() => setAssignTarget(d)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B3B2E] text-white font-semibold"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Assign Crew
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title="Assign Dump Clearance Crew"
        subtitle={assignTarget?.address}
      >
        <form onSubmit={handleAssign} className="space-y-4">
          <select
            required
            value={workerId}
            onChange={(e) => setWorkerId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
          >
            {workers.map((w) => (
              <option key={w._id} value={w._id}>
                {w.name} ({w.ward?.code || 'Bhopal'})
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-semibold"
          >
            Assign Hotspot Clearance
          </button>
        </form>
      </Modal>
    </div>
  );
}
