import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';
import {
  ClipboardCheck,
  CheckCircle2,
  ShieldCheck,
  Truck,
  AlertTriangle,
  Coins,
  Download,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/UI/PageHeader';
import { StatCard } from '../../components/UI/StatCard';
import { CardSkeleton } from '../../components/UI/Skeleton';
import api from '../../services/api';

const PIE_COLORS = ['#15803D', '#0B3B2E', '#D97706', '#0284C7', '#DC2626'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    api
      .get('/admin/analytics', { silent: true })
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await api.get('/admin/export/pickups', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kachara-bazar-bhopal-pickups.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Pickups CSV exported');
    } finally {
      setExporting(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="BMC Command Analytics" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  const { kpis, trend14Days, wasteCategories, wardCompliance } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bhopal Municipal Command Analytics"
        subtitle="Real-time operational overview across 8 pilot wards, fleet operations, and circular Eco-Points."
        badge="BMC Pilot Live"
        actions={
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={exporting}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B3B2E] hover:bg-[#134E3E] text-white text-sm font-semibold transition"
          >
            <Download className="w-4 h-4" />
            {exporting ? 'Exporting...' : 'Export Pickups CSV'}
          </button>
        }
      />

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Today's Pickups"
          value={kpis.todaysPickups}
          subtext={`${kpis.totalPickups} total pilot requests`}
          icon={ClipboardCheck}
          tone="pine"
        />
        <StatCard
          label="Completion Rate"
          value={`${kpis.completionRate}%`}
          subtext="Collected & verified share"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Segregation Compliance"
          value={`${kpis.segregationCompliance}%`}
          subtext="Correct source separation"
          icon={ShieldCheck}
          tone="green"
        />
        <StatCard
          label="Active Vehicles"
          value={kpis.activeVehicles}
          subtext="Currently on collection routes"
          icon={Truck}
          tone="pine"
        />
        <StatCard
          label="Open Dump Hotspots"
          value={kpis.openDumps}
          subtext="Open or assigned for clearance"
          icon={AlertTriangle}
          tone="red"
        />
        <StatCard
          label="Eco-Points Issued"
          value={kpis.pointsIssued.toLocaleString('en-IN')}
          subtext="Verified circular credits"
          icon={Coins}
          tone="gold"
        />
      </div>

      {/* Charts Row 1: 14-Day Trend + Waste Category Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 kb-card p-6 space-y-4">
          <div>
            <h2 className="font-heading font-bold text-base text-[#0F172A] dark:text-white">
              14-Day Pickup & Verification Trend
            </h2>
            <p className="text-xs text-[#64748B]">
              Daily scheduled vs. segregation-verified pickups across Bhopal
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend14Days}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Total Pickups"
                  stroke="#0B3B2E"
                  fill="#0B3B2E"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="verified"
                  name="Verified"
                  stroke="#15803D"
                  fill="#15803D"
                  fillOpacity={0.22}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 kb-card p-6 space-y-4">
          <div>
            <h2 className="font-heading font-bold text-base text-[#0F172A] dark:text-white">
              Waste Stream Split
            </h2>
            <p className="text-xs text-[#64748B]">Share by waste category</p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={wasteCategories}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                >
                  {wasteCategories.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-2">
            {wasteCategories.map((c, idx) => (
              <span
                key={c.name}
                className="inline-flex items-center gap-1.5 text-xs capitalize text-[#475569] dark:text-slate-300"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                />
                {c.name} ({c.value})
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2: Ward Segregation Compliance Bar Chart */}
      <div className="kb-card p-6 space-y-4">
        <div>
          <h2 className="font-heading font-bold text-base text-[#0F172A] dark:text-white">
            Ward-Wise Segregation Compliance (%)
          </h2>
          <p className="text-xs text-[#64748B]">
            Clean segregation score across all 8 Bhopal Municipal Corporation pilot wards
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={wardCompliance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar
                dataKey="compliancePct"
                name="Compliance %"
                fill="#15803D"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
