import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun, ArrowRight } from 'lucide-react';
import { BrandLogo } from '../UI/BrandLogo';
import { useThemeStore } from '../../store/useThemeStore';
import { useAuthStore } from '../../store/useAuthStore';

export function PublicNavbar() {
  const { theme, toggleTheme } = useThemeStore();
  const { user } = useAuthStore();
  const { pathname } = useLocation();

  const portalPath =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'worker'
      ? '/worker'
      : '/dashboard';

  return (
    <header className="sticky top-0 z-40 kb-glass-nav border-b border-[#E2E8F0] dark:border-[#1E2E26]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0">
          <BrandLogo />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link
            to="/"
            className={`transition ${
              pathname === '/'
                ? 'text-[#0B3B2E] dark:text-emerald-400 font-semibold'
                : 'text-[#475569] hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Pilot Overview
          </Link>
          <a
            href="/#hotspot-map"
            className="text-[#475569] hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white transition"
          >
            Bhopal Hotspot Map
          </a>
          <Link
            to="/about"
            className={`transition ${
              pathname === '/about'
                ? 'text-[#0B3B2E] dark:text-emerald-400 font-semibold'
                : 'text-[#475569] hover:text-[#0F172A] dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Architecture & Team
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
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

          {user ? (
            <Link
              to={portalPath}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-[#15803D] hover:bg-[#166534] text-white transition shadow-sm"
            >
              Open Portal
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-xl text-sm font-medium text-[#0F172A] dark:text-slate-200 hover:bg-[#F1F5F2] dark:hover:bg-[#192820] transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-[#15803D] hover:bg-[#166534] text-white transition shadow-sm"
              >
                Join Pilot
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
