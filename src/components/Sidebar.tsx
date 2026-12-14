import { useState } from 'react';
import {
  LayoutDashboard,
  CarFront,
  LogIn,
  LogOut,
  Grid3X3,
  History,
  BarChart3,
  Menu,
  X,
  CircleParking,
} from 'lucide-react';

export type PageId = 'dashboard' | 'entry' | 'exit' | 'slots' | 'history' | 'reports';

interface SidebarProps {
  page: PageId;
  onNavigate: (page: PageId) => void;
}

const NAV_ITEMS: { id: PageId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'entry', label: 'Vehicle Entry', icon: LogIn },
  { id: 'exit', label: 'Vehicle Exit', icon: LogOut },
  { id: 'slots', label: 'Parking Slots', icon: Grid3X3 },
  { id: 'history', label: 'Parking History', icon: History },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
];

export default function Sidebar({ page, onNavigate }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const nav = (
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
        const active = page === id;
        return (
          <button
            key={id}
            onClick={() => {
              onNavigate(id);
              setMobileOpen(false);
            }}
            className={`w-full flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
              active
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-navy-100/80 hover:bg-navy-800 hover:text-white'
            }`}
          >
            <Icon size={18} className="shrink-0" />
            {label}
          </button>
        );
      })}
    </nav>
  );

  const brand = (
    <div className="flex items-center gap-3 px-5 py-5 border-b border-navy-800">
      <div className="p-2 rounded-lg bg-blue-600 text-white">
        <CircleParking size={22} />
      </div>
      <div>
        <p className="font-display font-bold text-white text-lg leading-none tracking-wide">
          SMART PARK
        </p>
        <p className="text-[11px] text-navy-300 mt-1">Parking Lot Management</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-navy-900 flex items-center justify-between px-4 py-3 no-print">
        <div className="flex items-center gap-2 text-white">
          <CircleParking size={20} className="text-blue-400" />
          <span className="font-display font-bold tracking-wide">SMART PARK</span>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 text-white rounded-lg hover:bg-navy-800 transition"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 no-print">
          <div
            className="absolute inset-0 bg-navy-950/60 animate-fade-in"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-navy-900 flex flex-col animate-fade-in">
            <div className="flex items-center justify-between border-b border-navy-800 pr-3">
              <div className="flex-1">{brand}</div>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-2 text-navy-300 hover:text-white"
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>
            {nav}
            <p className="px-5 py-4 text-[11px] text-navy-400 border-t border-navy-800">
              Java Micro Project
            </p>
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 bg-navy-900 flex-col no-print">
        {brand}
        {nav}
        <div className="px-5 py-4 border-t border-navy-800">
          <div className="flex items-center gap-2 text-[11px] text-navy-400">
            <CarFront size={14} />
            <span>Java Micro Project &middot; v1.0</span>
          </div>
        </div>
      </aside>
    </>
  );
}
