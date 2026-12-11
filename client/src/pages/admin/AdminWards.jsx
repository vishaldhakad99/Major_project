import { useEffect, useState } from 'react';
import { Building2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/UI/PageHeader';
import { Modal } from '../../components/UI/Modal';
import { MapPicker } from '../../components/Map/MapPicker';
import api from '../../services/api';

export default function AdminWards() {
  const [wards, setWards] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    code: '',
    population: 35000,
    description: '',
    center: { type: 'Point', coordinates: [77.4126, 23.2599] },
  });

  const loadWards = () => {
    api.get('/wards', { silent: true }).then((res) => setWards(res.data.wards || []));
  };

  useEffect(() => {
    loadWards();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/wards', form);
      toast.success('Bhopal ward added');
      setOpen(false);
      setForm({
        name: '',
        code: '',
        population: 35000,
        description: '',
        center: { type: 'Point', coordinates: [77.4126, 23.2599] },
      });
      loadWards();
    } catch {
      // handled by axios interceptor
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bhopal Pilot Wards"
        subtitle="Geospatial boundaries and population baselines for municipal pilot wards."
        actions={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add Ward
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {wards.map((w) => (
          <div key={w._id} className="kb-card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-base text-[#0F172A] dark:text-white inline-flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#0B3B2E] dark:text-emerald-400" />
                {w.name}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F1F5F2] dark:bg-[#192820] text-[#0B3B2E] dark:text-emerald-300">
                {w.code}
              </span>
            </div>
            <p className="text-xs text-[#475569] dark:text-slate-400">
              {w.description || 'Bhopal Municipal Corporation Pilot Ward'}
            </p>
            <p className="text-xs font-medium text-[#64748B] tabular-nums">
              Est. Population: {Number(w.population || 0).toLocaleString('en-IN')}
            </p>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Bhopal Ward" maxWidth="max-w-xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Ward Name (e.g., Jahangirabad)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
            />
            <input
              type="text"
              required
              placeholder="Code (e.g., BPL-W40)"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
            />
          </div>
          <input
            type="number"
            placeholder="Population"
            value={form.population}
            onChange={(e) => setForm({ ...form, population: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
          />
          <input
            type="text"
            placeholder="Zone description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
          />
          <MapPicker
            value={form.center}
            onChange={(center) => setForm({ ...form, center })}
            height="220px"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-semibold"
          >
            Create Ward
          </button>
        </form>
      </Modal>
    </div>
  );
}
