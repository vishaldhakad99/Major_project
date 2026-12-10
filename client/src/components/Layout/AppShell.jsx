import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarPlus,
  PackageCheck,
  MapPin,
  AlertTriangle,
  Gift,
  Coins,
  Truck,
  ClipboardCheck,
  Megaphone,
  BarChart3,
  Users,
  Building2,
  Wrench,
  Route as RouteIcon,
  Radio,
  Bell,
  Sun,
  Moon,
  LogOut,
  ChevronLeft,
  ChevronRight,
  CheckCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { BrandLogo } from '../UI/BrandLogo';
import { useAuthStore } from '../../store/useAuthStore';
import { useThemeStore } from '../../store/useThemeStore';
import api from '../../services/api';
import { getSocket } from '../../services/socket';

const NAV_BY_ROLE = {
  citizen: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/dashboard/pickups/new', label: 'Schedule Pickup', icon: CalendarPlus },
    { to: '/dashboard/pickups', label: 'My Pickups', icon: PackageCheck },
    { to: '/dashboard/track', label: 'Live Truck', icon: Truck },
    { to: '/dashboard/dumps', label: 'Dump Hotspots', icon: AlertTriangle },
    { to: '/dashboard/rewards', label: 'Rewards Bazar', icon: Gift },
    { to: '/dashboard/points', label: 'Points Ledger', icon: Coins },
  ],
  worker: [
    { to: '/worker', label: 'Duty Overview', icon: LayoutDashboard, end: true },
    { to: '/worker/route', label: 'Active Route', icon: RouteIcon },
    { to: '/worker/dumps', label: 'Dump Clearance', icon: AlertTriangle },
    { to: '/worker/issues', label: 'Report Issue', icon: Wrench },
  ],
  admin: [
    { to: '/admin', label: 'Analytics', icon: BarChart3, end: true },
    { to: '/admin/pickups', label: 'Pickups', icon: ClipboardCheck },
    { to: '/admin/dumps', label: 'Dump Hotspots', icon: AlertTriangle },
    { to: '/admin/routes', label: 'Routes', icon: RouteIcon },
    { to: '/admin/live-map', label: 'Live Fleet Map', icon: Radio },
    { to: '/admin/vehicles', label: 'Vehicles', icon: Truck },
    { to: '/admin/wards', label: 'Wards', icon: Building2 },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/rewards', label: 'Rewards & Coupons', icon: Gift },
    { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/admin/issues', label: 'Field Issues', icon: Wrench },
  ],
};

export function AppShell() {
  const { user, logout, refreshBalance } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const navItems = NAV_BY_ROLE[user?.role] || NAV_BY_ROLE.citizen;
  const mobileBottomItems = navItems.slice(0, 5);

  const loadNotifications = async () => {
    try {
      const res = await api.get('/notifications', { silent: true });
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch {
      // silent background fetch
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !user) return;

    const wardId = user.ward?._id || user.ward;
    if (wardId) socket.emit('join:ward', String(wardId));
    socket.emit('join:user', String(user._id));

    const handleNearby = (payload) => {
      toast.success(payload.message || 'Collection truck is within 500m!', {
        duration: 6000,
      });
      loadNotifications();
    };

    const handleAnnouncement = (ann) => {
      toast(ann.title || 'New ward announcement', { icon: '📢' });
    };

    socket.on('truck:nearby', handleNearby);
    socket.on('announcement:new', handleAnnouncement);

    return () => {
      if (wardId) socket.emit('leave:ward', String(wardId));
      socket.off('truck:nearby', handleNearby);
      socket.off('announcement:new', handleAnnouncement);
    };
  }, [user]);

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all', {}, { silent: true });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAF8] dark:bg-[#0B1410]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r border-[#E2E8F0] dark:border-[#1E2E26] bg-white dark:bg-[#111C17] sticky top-0 h-screen transition-all duration-200 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#1E2E26]">
          <Link to="/" className="overflow-hidden">
            {collapsed ? (
              <div className="w-9 h-9 rounded-xl bg-[#0B3B2E] text-white flex items-center justify-center font-heading font-extrabold">
                KB
              </div>
            ) : (
              <BrandLogo size="sm" />
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#F1F5F2] dark:hover:bg-[#192820] transition"
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#0B3B2E] text-white shadow-sm'
                      : 'text-[#475569] dark:text-slate-300 hover:bg-[#F1F5F2] dark:hover:bg-[#192820] hover:text-[#0F172A] dark:hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#E2E8F0] dark:border-[#1E2E26] space-y-2">
          {!collapsed && user && (
            <div className="px-3 py-2.5 rounded-xl bg-[#F1F5F2] dark:bg-[#16231D]">
              <p className="text-xs font-semibold text-[#0F172A] dark:text-white truncate">
                {user.name}
              </p>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400 capitalize truncate">
                {user.role} · {user.ward?.code || 'Bhopal'}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-[#DC2626] hover:bg-[#FEE2E2]/60 dark:hover:bg-red-950/40 transition"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Navbar */}
        <header className="sticky top-0 z-30 h-16 kb-glass-nav border-b border-[#E2E8F0] dark:border-[#1E2E26] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/" className="lg:hidden shrink-0">
              <BrandLogo size="sm" />
            </Link>
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#475569] dark:text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
              <span className="font-medium text-[#0F172A] dark:text-slate-200">
                {user?.ward?.name || 'Bhopal Municipal Pilot'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {user?.role === 'citizen' && (
              <Link
                to="/dashboard/points"
                onClick={() => refreshBalance()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FEF3C7] text-[#D97706] border border-amber-200 dark:bg-amber-950/60 dark:border-amber-800/60 text-xs font-bold tabular-nums"
              >
                <Coins className="w-3.5 h-3.5" />
                <span>{user.ecoBalance ?? 0} pts</span>
              </Link>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] text-[#475569] dark:text-slate-300 hover:bg-[#F1F5F2] dark:hover:bg-[#192820] transition"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  loadNotifications();
                }}
                aria-label="Notifications"
                className="relative p-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] text-[#475569] dark:text-slate-300 hover:bg-[#F1F5F2] dark:hover:bg-[#192820] transition"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 kb-card p-3 shadow-elevated z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0] dark:border-[#1E2E26]">
                    <span className="text-xs font-heading font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#15803D] hover:underline"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#E2E8F0] dark:divide-[#1E2E26] mt-1">
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-[#64748B]">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n._id}
                          className={`py-2.5 px-1.5 ${
                            !n.isRead
                              ? 'bg-emerald-50/50 dark:bg-emerald-950/20 rounded-lg'
                              : ''
                          }`}
                        >
                          <p className="text-xs font-semibold text-[#0F172A] dark:text-white">
                            {n.title}
                          </p>
                          <p className="text-[11px] text-[#475569] dark:text-slate-400 mt-0.5">
                            {n.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden p-2 rounded-xl border border-[#E2E8F0] dark:border-[#1E2E26] text-[#DC2626] hover:bg-[#FEE2E2]/50 transition"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 kb-glass-nav border-t border-[#E2E8F0] dark:border-[#1E2E26] px-2 py-1.5 flex items-center justify-around">
        {mobileBottomItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-xl text-[11px] font-medium transition ${
                  isActive
                    ? 'text-[#0B3B2E] dark:text-emerald-400 font-semibold'
                    : 'text-[#64748B] dark:text-slate-400'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-[64px]">{item.label.split(' ')[0]}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
