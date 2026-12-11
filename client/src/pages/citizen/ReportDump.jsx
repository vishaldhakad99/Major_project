import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/UI/PageHeader';
import { MapPicker } from '../../components/Map/MapPicker';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../services/api';

export default function ReportDump() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [wards, setWards] = useState([]);
  const [ward, setWard] = useState(user?.ward?._id || '');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('medium');
  const [location, setLocation] = useState(
    user?.ward?.center || { type: 'Point', coordinates: [77.4342, 23.2156] }
  );
  const [photoBefore, setPhotoBefore] = useState(null);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('ward', ward);
      fd.append('address', address);
      fd.append('description', description);
      fd.append('severity', severity);
      fd.append('location', JSON.stringify(location));
      if (photoBefore) fd.append('photoBefore', photoBefore);

      await api.post('/dumps', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Dump hotspot reported! +30 Eco-Points once cleared.');
      navigate('/dashboard/dumps');
    } catch {
      // handled by interceptor
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title="Report Illegal Dump Hotspot"
        subtitle="Pin the open garbage pile on the Bhopal map. You earn +30 bonus Eco-Points as soon as BMC crew clears it."
      />

      <form onSubmit={handleSubmit} className="kb-card p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
              Ward
            </label>
            <select
              required
              value={ward}
              onChange={(e) => {
                setWard(e.target.value);
                const found = wards.find((w) => w._id === e.target.value);
                if (found?.center) setLocation(found.center);
              }}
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
              Severity Level
            </label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white"
            >
              <option value="low">Low (Small litter pile)</option>
              <option value="medium">Medium (Roadside bags / bin overflow)</option>
              <option value="high">High (Blocked drain / large open dump)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
            Nearest Landmark / Street Address
          </label>
          <input
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="e.g., Behind 10 No. Market Parking Gate, Arera Colony"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
            Waste Description
          </label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe waste type, approximate size, and access notes for sanitation crew..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm text-[#0F172A] dark:text-white"
          />
        </div>

        <MapPicker value={location} onChange={setLocation} />

        <div>
          <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200 mb-1.5">
            Before-Clearance Photo Proof (Optional)
          </label>
          <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#253A2F] bg-[#F8FAF8] dark:bg-[#16231D] cursor-pointer hover:border-[#DC2626] transition text-xs text-[#475569] dark:text-slate-300">
            <UploadCloud className="w-4 h-4 text-[#DC2626]" />
            <span>{photoBefore ? photoBefore.name : 'Attach photo of the open dump'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setPhotoBefore(e.target.files?.[0] || null)}
            />
          </label>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/dashboard/dumps')}
            className="px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] text-sm font-semibold text-[#475569]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#DC2626] hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold transition"
          >
            <AlertTriangle className="w-4 h-4" />
            {submitting ? 'Submitting...' : 'Submit Hotspot Report'}
          </button>
        </div>
      </form>
    </div>
  );
}
