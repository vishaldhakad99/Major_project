import { useEffect, useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/UI/PageHeader';
import { StatusBadge } from '../../components/UI/StatusBadge';
import { Modal } from '../../components/UI/Modal';
import { TableSkeleton } from '../../components/UI/Skeleton';
import api from '../../services/api';

export default function AdminPickups() {
  const [pickups, setPickups] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [wards, setWards] = useState([]);
  const [status, setStatus] = useState('all');
  const [ward, setWard] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [assignModal, setAssignModal] = useState(null);
  const [selectedWorker, setSelectedWorker] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('');

  const loadPickups = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (status !== 'all') params.set('status', status);
    if (ward !== 'all') params.set('ward', ward);
    if (search.trim()) params.set('search', search.trim());
    api
      .get(`/pickups?${params.toString()}`, { silent: true })
      .then((res) => setPickups(res.data.pickups || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    Promise.all([
      api.get('/admin/users?role=worker', { silent: true }),
      api.get('/vehicles', { silent: true }),
      api.get('/wards', { silent: true }),
    ]).then(([uRes, vRes, wRes]) => {
      const wList = uRes.data.users || [];
      const vList = vRes.data.vehicles || [];
      setWorkers(wList);
      setVehicles(vList);
      setWards(wRes.data.wards || []);
      if (wList[0]) setSelectedWorker(wList[0]._id);
      if (vList[0]) setSelectedVehicle(vList[0]._id);
    });
  }, []);

  useEffect(() => {
    loadPickups();
  }, [status, ward]);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!assignModal) return;
    try {
      await api.patch(`/pickups/${assignModal._id}/assign`, {
        assignedWorker: selectedWorker,
        assignedVehicle: selectedVehicle || undefined,
      });
      toast.success('Worker & vehicle assigned');
      setAssignModal(null);
      loadPickups();
    } catch {
      // handled by axios interceptor
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pickup Dispatch Console"
        subtitle="Filter citizen pickup requests across Bhopal wards and dispatch sanitation crews."
      />

      <div className="kb-card p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadPickups()}
            placeholder="Search address (press Enter)..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-xs text-[#0F172A] dark:text-white"
          />
        </div>

        <select
          value={ward}
          onChange={(e) => setWard(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-xs"
        >
          <option value="all">All Wards</option>
          {wards.map((w) => (
            <option key={w._id} value={w._id}>
              {w.name}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-xs"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="assigned">Assigned</option>
          <option value="on_the_way">On the way</option>
          <option value="collected">Collected</option>
          <option value="verified">Verified</option>
        </select>

        <button
          type="button"
          onClick={loadPickups}
          className="px-4 py-2 rounded-xl bg-[#0B3B2E] text-white text-xs font-semibold"
        >
          Filter
        </button>
      </div>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : (
        <div className="kb-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F1F5F2] dark:bg-[#16231D] text-xs uppercase text-[#64748B] border-b border-[#E2E8F0] dark:border-[#1E2E26]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Citizen & Address</th>
                  <th className="px-4 py-3 font-semibold">Ward</th>
                  <th className="px-4 py-3 font-semibold">Type / Slot</th>
                  <th className="px-4 py-3 font-semibold">Assigned Crew</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E2E26]">
                {pickups.map((p) => (
                  <tr key={p._id} className="hover:bg-[#F8FAF8] dark:hover:bg-[#16231D]/50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#0F172A] dark:text-white text-xs">
                        {p.citizen?.name || 'Citizen'}
                      </p>
                      <p className="text-xs text-[#64748B] truncate max-w-xs">
                        {p.address}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#475569] dark:text-slate-300">
                      {p.ward?.code || 'Bhopal'}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className="font-bold uppercase text-[#0B3B2E] dark:text-emerald-400">
                        {p.wasteType}
                      </span>
                      <p className="text-[11px] text-[#64748B]">{p.slot}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#475569] dark:text-slate-300">
                      {p.assignedWorker?.name || 'Unassigned'}
                      {p.assignedVehicle?.regNumber && (
                        <span className="block text-[11px] text-[#64748B]">
                          {p.assignedVehicle.regNumber}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {['pending', 'assigned'].includes(p.status) && (
                        <button
                          type="button"
                          onClick={() => setAssignModal(p)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          Dispatch
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(assignModal)}
        onClose={() => setAssignModal(null)}
        title="Dispatch Sanitation Crew"
        subtitle={assignModal?.address}
      >
        <form onSubmit={handleAssign} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Sanitation Worker
            </label>
            <select
              required
              value={selectedWorker}
              onChange={(e) => setSelectedWorker(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
            >
              {workers.map((w) => (
                <option key={w._id} value={w._id}>
                  {w.name} ({w.ward?.code || 'Bhopal'})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Collection Vehicle
            </label>
            <select
              value={selectedVehicle}
              onChange={(e) => setSelectedVehicle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
            >
              <option value="">Optional vehicle</option>
              {vehicles.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.regNumber} ({v.type.replace('_', ' ')})
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-semibold"
          >
            Confirm Dispatch
          </button>
        </form>
      </Modal>
    </div>
  );
}
