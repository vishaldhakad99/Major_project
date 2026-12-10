import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, CheckCircle2, Leaf, Recycle, Cpu, Flame, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/UI/PageHeader';
import { MapPicker } from '../../components/Map/MapPicker';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../services/api';

const WASTE_TYPES = [
  {
    id: 'wet',
    label: 'Wet Organic',
    desc: 'Kitchen scraps, peels, garden leaves',
    icon: Leaf,
  },
  {
    id: 'dry',
    label: 'Dry Waste',
    desc: 'Paper, wrappers, clean cardboard',
    icon: Trash2,
  },
  {
    id: 'recyclable',
    label: 'Recyclable',
    desc: 'PET bottles, metal cans, glass',
    icon: Recycle,
  },
  {
    id: 'e-waste',
    label: 'E-Waste',
    desc: 'Cables, batteries, small electronics',
    icon: Cpu,
  },
  {
    id: 'hazardous',
    label: 'Hazardous',
    desc: 'Sanitary, expired meds, paint tins',
    icon: Flame,
  },
];

const SLOTS = [
  '07:00 AM - 09:00 AM',
  '09:00 AM - 11:00 AM',
  '04:00 PM - 06:00 PM',
];

export default function SchedulePickup() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [wards, setWards] = useState([]);
  const [wasteType, setWasteType] = useState('recyclable');
  const [ward, setWard] = useState(user?.ward?._id || '');
  const [address, setAddress] = useState(user?.address || '');
  const [slot, setSlot] = useState(SLOTS[0]);
  const [estimatedWeightKg, setEstimatedWeightKg] = useState('4');
  const [location, setLocation] = useState(
    user?.ward?.center || { type: 'Point', coordinates: [77.4342, 23.2156] }
  );
  const [photo, setPhoto] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get('/public/wards', { silent: true })
      .then((res) => {
        const list = res.data.wards || [];
        setWards(list);
        if (!ward && list.length > 0) {
          setWard(list[0]._id);
          setLocation(list[0].center);
        }
      })
      .catch(() => {});
  }, [ward]);

  const handleWardChange = (nextWardId) => {
    setWard(nextWardId);
    const found = wards.find((w) => w._id === nextWardId);
    if (found?.center) setLocation(found.center);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('wasteType', wasteType);
      fd.append('ward', ward);
      fd.append('address', address);
      fd.append('slot', slot);
      fd.append('estimatedWeightKg', estimatedWeightKg);
      fd.append('location', JSON.stringify(location));
      if (photo) fd.append('photo', photo);

      const res = await api.post('/pickups', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Doorstep pickup scheduled!');
      navigate(`/dashboard/pickups/${res.data.pickup._id}`);
    } catch {
      // handled by interceptor
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Schedule Segregated Pickup"
        subtitle="Select waste category, drop your exact Bhopal location pin, and choose a collection slot."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Waste Type Selector */}
        <div className="kb-card p-6 space-y-4">
          <h2 className="font-heading font-bold text-base text-[#0F172A] dark:text-white">
            1. Select Waste Category
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {WASTE_TYPES.map((wt) => {
              const Icon = wt.icon;
              const selected = wasteType === wt.id;
              return (
                <button
                  key={wt.id}
                  type="button"
                  onClick={() => setWasteType(wt.id)}
                  className={`p-3.5 rounded-xl border text-left transition ${
                    selected
                      ? 'border-[#15803D] bg-emerald-50/70 dark:bg-emerald-950/50 ring-2 ring-[#15803D]/25'
                      : 'border-[#E2E8F0] dark:border-[#1E2E26] hover:bg-[#F8FAF8] dark:hover:bg-[#16231D]'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 mb-2 ${
                      selected ? 'text-[#15803D]' : 'text-[#64748B]'
                    }`}
                  />
                  <p className="text-xs font-bold text-[#0F172A] dark:text-white">
                    {wt.label}
                  </p>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-0.5 leading-snug">
                    {wt.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Slot, Ward, Address & Location */}
        <div className="kb-card p-6 space-y-5">
          <h2 className="font-heading font-bold text-base text-[#0F172A] dark:text-white">
            2. Collection Details & Map Pin
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
                Bhopal Ward
              </label>
              <select
                required
                value={ward}
                onChange={(e) => handleWardChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white"
              >
                {wards.map((w) => (
                  <option key={w._id} value={w._id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
                Preferred Time Slot
              </label>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white"
              >
                {SLOTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
                Estimated Weight (kg)
              </label>
              <input
                type="number"
                min="0.5"
                max="500"
                step="0.5"
                value={estimatedWeightKg}
                onChange={(e) => setEstimatedWeightKg(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
              Doorstep Address & Landmark
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House / Plot No., Colony, Landmark in Bhopal"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white"
            />
          </div>

          <MapPicker value={location} onChange={setLocation} />

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
              Optional Segregated Bin Photo
            </label>
            <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#253A2F] bg-[#F8FAF8] dark:bg-[#16231D] cursor-pointer hover:border-[#15803D] transition text-xs text-[#475569] dark:text-slate-300">
              <UploadCloud className="w-4 h-4 text-[#15803D]" />
              <span>{photo ? photo.name : 'Click to attach photo (JPG/PNG, max 5MB)'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setPhoto(e.target.files?.[0] || null)}
              />
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/dashboard/pickups')}
            className="px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] text-sm font-semibold text-[#475569] dark:text-slate-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 text-white text-sm font-semibold transition shadow-sm"
          >
            <CheckCircle2 className="w-4 h-4" />
            {submitting ? 'Scheduling...' : 'Confirm Pickup Request'}
          </button>
        </div>
      </form>
    </div>
  );
}
