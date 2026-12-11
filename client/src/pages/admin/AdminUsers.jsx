import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/UI/PageHeader';
import { TableSkeleton } from '../../components/UI/Skeleton';
import api from '../../services/api';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadUsers = () => {
    setLoading(true);
    api
      .get(`/admin/users?role=${role}`, { silent: true })
      .then((res) => setUsers(res.data.users || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, [role]);

  const updateUser = async (id, patch) => {
    try {
      await api.patch(`/admin/users/${id}`, patch);
      toast.success('User account updated');
      loadUsers();
    } catch {
      // handled by axios interceptor
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users & Sanitation Roles"
        subtitle="Manage citizen accounts, sanitation crew roles, and account activation."
      />

      <div className="flex items-center gap-2">
        {['all', 'citizen', 'worker', 'admin'].map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRole(r)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize ${
              role === r
                ? 'bg-[#0B3B2E] text-white'
                : 'bg-white dark:bg-[#111C17] border border-[#E2E8F0] dark:border-[#1E2E26] text-[#475569]'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : (
        <div className="kb-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F1F5F2] dark:bg-[#16231D] text-xs uppercase text-[#64748B] border-b border-[#E2E8F0] dark:border-[#1E2E26]">
                <tr>
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Ward</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Eco-Points</th>
                  <th className="px-4 py-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E2E26]">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-xs text-[#0F172A] dark:text-white">
                        {u.name}
                      </p>
                      <p className="text-[11px] text-[#64748B]">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#475569] dark:text-slate-300">
                      {u.ward?.code || 'N/A'}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        onChange={(e) => updateUser(u._id, { role: e.target.value })}
                        className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] dark:border-[#1E2E26] bg-[#F8FAF8] dark:bg-[#16231D] text-xs font-semibold capitalize"
                      >
                        <option value="citizen">citizen</option>
                        <option value="worker">worker</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs font-bold text-[#D97706] tabular-nums">
                      {u.ecoBalance} pts
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => updateUser(u._id, { isActive: !u.isActive })}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                          u.isActive
                            ? 'bg-emerald-50 text-[#15803D]'
                            : 'bg-[#FEE2E2] text-[#DC2626]'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Suspended'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
