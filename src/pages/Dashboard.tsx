import {
  LayoutDashboard,
  CarFront,
  Bike,
  SquareParking,
  SquareX,
  IndianRupee,
  ArrowRight,
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import type { ParkingSlot, ParkingTicket } from '@/lib/types';
import { computeStats } from '@/lib/stats';
import { formatCurrency, formatTime } from '@/lib/types';
import type { PageId } from '@/components/Sidebar';

interface DashboardProps {
  slots: ParkingSlot[];
  tickets: ParkingTicket[];
  onNavigate: (page: PageId) => void;
}

export default function Dashboard({ slots, tickets, onNavigate }: DashboardProps) {
  const stats = computeStats(slots, tickets);
  const active = tickets
    .filter((t) => !t.exit_time)
    .sort((a, b) => new Date(b.entry_time).getTime() - new Date(a.entry_time).getTime())
    .slice(0, 6);
  const occupancyPercent =
    stats.totalSlots > 0 ? Math.round((stats.occupiedSlots / stats.totalSlots) * 100) : 0;

  return (
    <div className="animate-fade-in">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-bold text-navy-900">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">
          Live overview of the parking lot at a glance.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard
          icon={SquareParking}
          label="Total Parking Slots"
          value={stats.totalSlots}
          accent="navy"
        />
        <StatCard
          icon={SquareX}
          label="Available Slots"
          value={stats.availableSlots}
          accent="green"
        />
        <StatCard
          icon={CarFront}
          label="Occupied Slots"
          value={stats.occupiedSlots}
          accent="red"
        />
        <StatCard
          icon={LayoutDashboard}
          label="Vehicles Currently Parked"
          value={stats.totalParked}
          accent="blue"
        />
        <StatCard
          icon={IndianRupee}
          label="Today's Revenue"
          value={formatCurrency(stats.todayRevenue)}
          accent="amber"
        />
        <StatCard
          icon={Bike}
          label="Bikes Parked Now"
          value={stats.activeByVehicle.bike}
          accent="blue"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mt-6">
        <div className="card p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-navy-900">Recent Entries</h2>
            <button
              onClick={() => onNavigate('history')}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 transition"
            >
              View history <ArrowRight size={14} />
            </button>
          </div>
          {active.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">
              No vehicles currently parked. New entries will appear here.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {active.map((t) => (
                <li key={t.id} className="flex items-center justify-between py-3 gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`p-2 rounded-lg ${
                        t.vehicle_type === 'car' ? 'bg-blue-50 text-blue-600' : 'bg-cyan-50 text-cyan-600'
                      }`}
                    >
                      {t.vehicle_type === 'car' ? <CarFront size={18} /> : <Bike size={18} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-navy-900 font-mono">
                        {t.vehicle_number}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{t.owner_name}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold text-navy-800">Slot {t.slot_number}</p>
                    <p className="text-xs text-slate-400">In at {formatTime(t.entry_time)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5">
          <h2 className="font-display font-semibold text-navy-900 mb-4">Lot Occupancy</h2>
          <div className="flex items-center justify-center py-2">
            <div
              className="relative w-36 h-36 rounded-full"
              style={{
                background: `conic-gradient(#2563eb 0% ${occupancyPercent}%, #e2e8f0 ${occupancyPercent}% 100%)`,
              }}
            >
              <div className="absolute inset-2.5 bg-white rounded-full flex flex-col items-center justify-center">
                <span className="font-display text-3xl font-bold text-navy-900">
                  {occupancyPercent}%
                </span>
                <span className="text-[11px] text-slate-500 uppercase tracking-wide">full</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4 text-center">
            <div className="rounded-xl bg-emerald-50 p-3">
              <p className="text-xl font-display font-bold text-emerald-600">
                {stats.availableSlots}
              </p>
              <p className="text-[11px] text-emerald-700 font-medium uppercase tracking-wide">
                Available
              </p>
            </div>
            <div className="rounded-xl bg-red-50 p-3">
              <p className="text-xl font-display font-bold text-red-600">{stats.occupiedSlots}</p>
              <p className="text-[11px] text-red-700 font-medium uppercase tracking-wide">
                Occupied
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
