import { LogOut, CircleParking, Clock } from 'lucide-react';
import type { AdminSession } from '@/hooks/useAdminAuth';

interface TopBarProps {
  session: AdminSession;
  onLogout: () => void;
  title: string;
}

export default function TopBar({ session, onLogout, title }: TopBarProps) {
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <header className="sticky top-16 lg:top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200 no-print">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center gap-2 min-w-0">
          <CircleParking size={18} className="text-blue-600 shrink-0 lg:hidden" />
          <h2 className="font-display font-semibold text-navy-900 truncate">{title}</h2>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Clock size={14} /> {today}
          </span>
          <div className="flex items-center gap-2.5">
            <div className="text-right leading-tight">
              <p className="text-sm font-semibold text-navy-900 capitalize">{session.username}</p>
              <p className="text-[11px] text-slate-400">Administrator</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-navy-900 text-white flex items-center justify-center font-display font-bold text-sm uppercase">
              {session.username.charAt(0)}
            </div>
            <button
              onClick={onLogout}
              className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
