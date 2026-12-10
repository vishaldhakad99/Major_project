import { Link } from 'react-router-dom';
import { BrandLogo } from '../UI/BrandLogo';

export function PublicFooter() {
  return (
    <footer className="bg-[#0B3B2E] text-emerald-50 border-t border-emerald-900/60 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <BrandLogo light />
            <p className="text-sm text-emerald-100/80 max-w-sm leading-relaxed">
              Smart municipal waste segregation, live ward fleet telemetry, and
              circular eco-reward infrastructure built for Bhopal Municipal
              Corporation&apos;s 8-ward pilot.
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-heading font-bold text-white uppercase tracking-wider text-xs">
              Platform Portals
            </p>
            <ul className="space-y-2 text-emerald-100/80">
              <li>
                <Link to="/login" className="hover:text-white transition">
                  Citizen Eco-Reward Portal
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">
                  Sanitation Worker Field Console
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">
                  BMC Ward Command & Analytics
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition">
                  System Architecture & Team
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-heading font-bold text-white uppercase tracking-wider text-xs">
              Civic Pilot Coverage
            </p>
            <p className="text-emerald-100/80 leading-relaxed">
              Arera Colony · MP Nagar · Kolar Road · Habibganj · Shahpura · TT
              Nagar · Govindpura BHEL · Chowk Bazaar
            </p>
            <p className="text-xs text-emerald-200/70 pt-1">
              Developed at SIRTE Bhopal · Guided by Prof. Virendra Singh
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-emerald-800/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-emerald-200/70">
          <p>© {new Date().getFullYear()} Kachara Bazar · Bhopal Smart Civic Pilot</p>
          <p>Segregate · Track · Earn · Recycle</p>
        </div>
      </div>
    </footer>
  );
}
