import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/useAuthStore';
import { AppShell } from './components/Layout/AppShell';
import { CardSkeleton } from './components/UI/Skeleton';

// Public pages
import LandingPage from './pages/public/LandingPage';
import AboutPage from './pages/public/AboutPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

// Citizen pages
import CitizenOverview from './pages/citizen/CitizenOverview';
import SchedulePickup from './pages/citizen/SchedulePickup';
import MyPickups from './pages/citizen/MyPickups';
import PickupDetail from './pages/citizen/PickupDetail';
import LiveTracker from './pages/citizen/LiveTracker';
import CitizenDumps from './pages/citizen/CitizenDumps';
import ReportDump from './pages/citizen/ReportDump';
import RewardsBazar from './pages/citizen/RewardsBazar';
import PointsLedger from './pages/citizen/PointsLedger';

// Worker pages
import WorkerDashboard from './pages/worker/WorkerDashboard';
import WorkerRoute from './pages/worker/WorkerRoute';
import WorkerDumps from './pages/worker/WorkerDumps';
import WorkerIssues from './pages/worker/WorkerIssues';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminPickups from './pages/admin/AdminPickups';
import AdminDumps from './pages/admin/AdminDumps';
import AdminRoutes from './pages/admin/AdminRoutes';
import AdminLiveMap from './pages/admin/AdminLiveMap';
import AdminVehicles from './pages/admin/AdminVehicles';
import AdminWards from './pages/admin/AdminWards';
import AdminUsers from './pages/admin/AdminUsers';
import AdminRewards from './pages/admin/AdminRewards';
import AdminAnnouncements from './pages/admin/AdminAnnouncements';
import AdminIssues from './pages/admin/AdminIssues';

function roleHome(role) {
  if (role === 'admin') return '/admin';
  if (role === 'worker') return '/worker';
  return '/dashboard';
}

function ProtectedRoute({ allowedRoles, children }) {
  const { user, initialized } = useAuthStore();

  if (!initialized) {
    return (
      <div className="max-w-3xl mx-auto p-8">
        <CardSkeleton lines={4} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={roleHome(user.role)} replace />;
  }

  return children;
}

export default function App() {
  const { fetchMe } = useAuthStore();

  useEffect(() => {
    fetchMe({ silent: true });
  }, [fetchMe]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: '12px',
            background: '#0B3B2E',
            color: '#FFFFFF',
            fontSize: '13px',
            fontWeight: 500,
          },
        }}
      />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Citizen Portal */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['citizen', 'admin']}>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<CitizenOverview />} />
          <Route path="pickups" element={<MyPickups />} />
          <Route path="pickups/new" element={<SchedulePickup />} />
          <Route path="pickups/:id" element={<PickupDetail />} />
          <Route path="track" element={<LiveTracker />} />
          <Route path="dumps" element={<CitizenDumps />} />
          <Route path="dumps/report" element={<ReportDump />} />
          <Route path="rewards" element={<RewardsBazar />} />
          <Route path="points" element={<PointsLedger />} />
        </Route>

        {/* Sanitation Worker Portal */}
        <Route
          path="/worker"
          element={
            <ProtectedRoute allowedRoles={['worker', 'admin']}>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<WorkerDashboard />} />
          <Route path="route" element={<WorkerRoute />} />
          <Route path="dumps" element={<WorkerDumps />} />
          <Route path="issues" element={<WorkerIssues />} />
        </Route>

        {/* Municipal Admin Console */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="pickups" element={<AdminPickups />} />
          <Route path="dumps" element={<AdminDumps />} />
          <Route path="routes" element={<AdminRoutes />} />
          <Route path="live-map" element={<AdminLiveMap />} />
          <Route path="vehicles" element={<AdminVehicles />} />
          <Route path="wards" element={<AdminWards />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="rewards" element={<AdminRewards />} />
          <Route path="announcements" element={<AdminAnnouncements />} />
          <Route path="issues" element={<AdminIssues />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
