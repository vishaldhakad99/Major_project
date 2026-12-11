import { useEffect, useState } from 'react';
import { Megaphone, Trash2, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/UI/PageHeader';
import api from '../../services/api';

export default function AdminAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [wards, setWards] = useState([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [ward, setWard] = useState('');
  const [priority, setPriority] = useState('info');

  const loadData = () => {
    Promise.all([
      api.get('/announcements?includeInactive=true', { silent: true }),
      api.get('/wards', { silent: true }),
    ]).then(([aRes, wRes]) => {
      setAnnouncements(aRes.data.announcements || []);
      setWards(wRes.data.wards || []);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePublish = async (e) => {
    e.preventDefault();
    try {
      await api.post('/announcements', {
        title,
        body,
        ward: ward || null,
        priority,
      });
      toast.success('Announcement broadcast sent');
      setTitle('');
      setBody('');
      loadData();
    } catch {
      // handled by axios interceptor
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/announcements/${id}`);
      toast.success('Announcement removed');
      loadData();
    } catch {
      // handled by axios interceptor
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ward & City Announcements"
        subtitle="Broadcast real-time collection drives and schedule alerts to Bhopal wards."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handlePublish} className="lg:col-span-5 kb-card p-6 space-y-4 h-fit">
          <h2 className="font-heading font-bold text-base text-[#0F172A] dark:text-white flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#15803D]" />
            New Civic Broadcast
          </h2>
          <input
            type="text"
            required
            placeholder="Headline"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-xs"
            >
              <option value="">City-Wide (All 8 Wards)</option>
              {wards.map((w) => (
                <option key={w._id} value={w._id}>
                  {w.name}
                </option>
              ))}
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-xs"
            >
              <option value="info">Info</option>
              <option value="warning">Schedule Alert</option>
              <option value="urgent">Urgent Notice</option>
            </select>
          </div>
          <textarea
            rows={4}
            required
            placeholder="Announcement message..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-sm"
          />
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0B3B2E] text-white text-sm font-semibold"
          >
            <Send className="w-4 h-4" />
            Broadcast Announcement
          </button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {announcements.map((a) => (
            <div key={a._id} className="kb-card p-5 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase text-[#15803D]">
                  {a.ward?.name || 'City-Wide'} · {a.priority}
                </span>
                <h3 className="font-heading font-bold text-sm text-[#0F172A] dark:text-white">
                  {a.title}
                </h3>
                <p className="text-xs text-[#475569] dark:text-slate-400">
                  {a.body}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(a._id)}
                className="p-2 rounded-lg text-[#DC2626] hover:bg-[#FEE2E2]"
                aria-label="Delete announcement"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
