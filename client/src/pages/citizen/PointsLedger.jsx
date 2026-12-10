import { useEffect, useState } from 'react';
import { Coins, ArrowUpRight, ArrowDownLeft, Flame } from 'lucide-react';
import { PageHeader } from '../../components/UI/PageHeader';
import { StatCard } from '../../components/UI/StatCard';
import { TableSkeleton } from '../../components/UI/Skeleton';
import { EmptyState } from '../../components/UI/EmptyState';
import api from '../../services/api';

export default function PointsLedger() {
  const [data, setData] = useState({
    ecoBalance: 0,
    lifetimePoints: 0,
    streakCount: 0,
    transactions: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/points/ledger', { silent: true })
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Eco-Points Ledger"
        subtitle="Audit every earned segregation credit, dump clearance bonus, and reward redemption."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Available Balance"
          value={`${data.ecoBalance} pts`}
          icon={Coins}
          tone="gold"
        />
        <StatCard
          label="Lifetime Earned"
          value={`${data.lifetimePoints} pts`}
          icon={ArrowUpRight}
          tone="green"
        />
        <StatCard
          label="Clean Segregation Streak"
          value={`${data.streakCount} pickups`}
          icon={Flame}
          tone="pine"
        />
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : data.transactions.length === 0 ? (
        <EmptyState
          icon={Coins}
          title="No Eco-Point transactions yet"
          description="Schedule a segregated pickup or report a dump hotspot to start building your green balance."
        />
      ) : (
        <div className="kb-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F1F5F2] dark:bg-[#16231D] text-xs uppercase text-[#64748B] border-b border-[#E2E8F0] dark:border-[#1E2E26]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Activity</th>
                  <th className="px-5 py-3.5 font-semibold">Type</th>
                  <th className="px-5 py-3.5 font-semibold">Date</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Points</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E2E26]">
                {data.transactions.map((tx) => {
                  const isDebit = tx.type === 'redeem' || tx.type === 'penalty';
                  return (
                    <tr key={tx._id} className="hover:bg-[#F8FAF8] dark:hover:bg-[#16231D]/60">
                      <td className="px-5 py-3.5 font-medium text-[#0F172A] dark:text-white">
                        {tx.reason}
                      </td>
                      <td className="px-5 py-3.5 capitalize text-xs text-[#475569] dark:text-slate-300">
                        <span className="inline-flex items-center gap-1">
                          {isDebit ? (
                            <ArrowDownLeft className="w-3.5 h-3.5 text-[#DC2626]" />
                          ) : (
                            <ArrowUpRight className="w-3.5 h-3.5 text-[#15803D]" />
                          )}
                          {tx.type}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#64748B] tabular-nums">
                        {new Date(tx.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td
                        className={`px-5 py-3.5 text-right font-bold tabular-nums ${
                          isDebit ? 'text-[#DC2626]' : 'text-[#15803D]'
                        }`}
                      >
                        {isDebit ? `-${tx.amount}` : `+${tx.amount}`}
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold text-[#0F172A] dark:text-white tabular-nums">
                        {tx.balanceAfter}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
