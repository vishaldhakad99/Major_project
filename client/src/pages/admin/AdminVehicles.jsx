import { useEffect, useState } from 'react';
import { Truck, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/UI/PageHeader';
import { StatusBadge } from '../../components/UI/StatusBadge';
import { Modal } from '../../components/UI/Modal';
import api from '../../services/api';

export default function AdminVehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [wards, setWards] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    regNumber: '',
    type: 'tipper_truck',
    ward: '',
    driver: '',
    capacityKg: 1500,
  });

  const loadData = () => {
    Promise.all([
      api.get('/vehicles', { silent: true }),
      api.get('/wards', { silent: true }),
      api.get('/admin/users?role=worker', { silent: true }),
    ]).then(([vRes, wRes, uRes]) => {
      setVehicles(vRes.data.vehicles || []);
      const wList = wRes.data.wards || [];
      setWards(wList);
      setWorkers(uRes.data.users || []);
      if (!form.ward && wList[0]) {
        setForm((f) => ({ ...f, ward: wList[0]._id }));
      }
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const wObj = wards.find((w) => w._id === form.ward);
      await api.post('/vehicles', {
        ...form,
        currentLocation: wObj?.center,
      });
      toast.success('Vehicle added to Bhopal fleet');
      setOpen(false);
      setForm((f) => ({ ...f, regNumber: '' }));
      loadData();
    } catch {
      // handled by axios interceptor
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/vehicles/${id}`, { status });
      toast.success('Vehicle status updated');
      loadData();
    } catch {
      // handled by axios interceptor
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fleet Vehicles"
        subtitle="Manage BMC tipper trucks, compactors, and electric collection carts."
        actions={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add Vehicle
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {vehicles.map((v) => (
          <div key={v._id} className="kb-card p-5 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-heading font-extrabold text-base text-[#0F172A] dark:text-white inline-flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#0B3B2E] dark:text-emerald-400" />
                  {v.regNumber}
                </p>
                <p className="text-xs text-[#64748B] capitalize mt-0.5">
                  {v.type.replace('_', ' ')} · {v.capacityKg} kg
                </p>
              </div>
              <StatusBadge status={v.status} />
            </div>

            <div className="text-xs text-[#475569] dark:text-slate-300 space-y-1">
              <p>Ward: {v.ward?.name || 'Unassigned'}</p>
              <p>Driver: {v.driver?.name || 'Unassigned'}</p>
            </div>

            <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#1E2E26] flex items-center gap-2">
              {['idle', 'on_route', 'maintenance'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleStatusChange(v._id, s)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize transition ${
                    v.status === s
                      ? 'bg-[#0B3B2E] text-white'
                      : 'bg-[#F1F5F2] dark:bg-[#192820] text-[#475569] dark:text-slate-300'
                  }`}
                >
                  {s.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Register Fleet Vehicle">
        <form onSubmit={handleCreate} className="space-y-4">
          <input
            type="text"
            required
            placeholder="Registration e.g. MP-04-GB-5510"
            value={form.regNumber}
            onChange={(e) => setForm({ ...form, regNumber: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="px-3 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
            >
              <option value="tipper_truck">Tipper Truck</option>
              <option value="compactor">Compactor</option>
              <option value="e_cart">E-Cart</option>
              <option value="mini_van">Mini Van</option>
            </select>
            <input
              type="number"
              min="100"
              value={form.capacityKg}
              onChange={(e) => setForm({ ...form, capacityKg: e.target.value })}
              className="px-3 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
            />
          </div>
          <select
            value={form.ward}
            onChange={(e) => setForm({ ...form, ward: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
          >
            {wards.map((w) => (
              <option key={w._id} value={w._id}>
                {w.name}
              </option>
            ))}
          </select>
          <select
            value={form.driver}
            onChange={(e) => setForm({ ...form, driver: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
          >
            <option value="">Assign Driver (optional)</option>
            {workers.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-semibold"
          >
            Add Vehicle
          </button>
        </form>
      </Modal>
    </div>
  );
}
