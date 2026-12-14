import { useMemo } from 'react';
import {
  IndianRupee,
  LayoutDashboard,
  CarFront,
  Bike,
  TrendingUp,
} from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import type { ParkingSlot, ParkingTicket, VehicleType } from '@/lib/types';
import { computeStats } from '@/lib/stats';
import { formatCurrency } from '@/lib/types';

interface ReportsProps {
  slots: ParkingSlot[];
  tickets: ParkingTicket[];
}

interface DayRevenue {
  label: string;
  car: number;
  bike: number;
  total: number;
}

export default function Reports({ slots, tickets }: ReportsProps) {
  const stats = useMemo(() => computeStats(slots, tickets), [slots, tickets]);
  const completed = tickets.filter((t) => t.exit_time && t.fee != null);
  const totalRevenue = completed.reduce((s, t) => s + (t.fee ?? 0), 0);

  const byType = (type: VehicleType) => completed.filter((t) => t.vehicle_type === type);
  const carRevenue = byType('car').reduce((s, t) => s + (t.fee ?? 0), 0);
  const bikeRevenue = byType('bike').reduce((s, t) => s + (t.fee ?? 0), 0);

  const last7Days: DayRevenue[] = useMemo(() => {
    const days: DayRevenue[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayTickets = completed.filter((t) => {
        const exit = new Date(t.exit_time!);
        return (
          exit.getDate() === d.getDate() &&
          exit.getMonth() === d.getMonth() &&
          exit.getFullYear() === d.getFullYear()
        );
      });
      const car = dayTickets
        .filter((t) => t.vehicle_type === 'car')
        .reduce((s, t) => s + (t.fee ?? 0), 0);
      const bike = dayTickets
        .filter((t) => t.vehicle_type === 'bike')
        .reduce((s, t) => s + (t.fee ?? 0), 0);
      days.push({
        label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        car,
        bike,
        total: car + bike,
      });
    }
    return days;
  }, [completed]);

  const maxDay = Math.max(1, ...last7Days.map((d) => d.total));
  const totalSessions = completed.length || 1;

  // Pie chart (CSS conic-gradient) for car vs bike revenue.
  const totalRev = Math.max(1, carRevenue + bikeRevenue);
  const carPct = Math.round((carRevenue / totalRev) * 100);
  const bikePct = 100 - carPct;

  const barChart = (values: { label: string; value: number; color: string }[], max: number) => (
    <div className="flex items-end justify-between gap-2 h-44">
      {values.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
          <span className="text-[10px] font-semibold text-slate-500">
            {v.value > 0 ? Math.round(v.value) : ''}
          </span>
          <div className="w-full flex items-end h-32">
            <div
              className={`w-full rounded-t-md ${v.color} transition-all duration-700 ease-out`}
              style={{ height: `${Math.max(2, (v.value / max) * 100)}%` }}
            />
          </div>
          <span className="text-[11px] text-slate-500">{v.label}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="animate-fade-in">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-bold text-navy-900">Reports</h1>
        <p className="text-sm text-slate-500 mt-1">
          Revenue, vehicle statistics and parking availability insights.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={IndianRupee} label="Total Revenue" value={formatCurrency(totalRevenue)} accent="amber" />
        <StatCard icon={LayoutDashboard} label="Completed Sessions" value={completed.length} accent="navy" />
        <StatCard
          icon={CarFront}
          label="Car Revenue"
          value={formatCurrency(carRevenue)}
          accent="blue"
        />
        <StatCard
          icon={Bike}
          label="Bike Revenue"
          value={formatCurrency(bikeRevenue)}
          accent="green"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mt-6">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-navy-900">Revenue - Last 7 Days</h2>
            <TrendingUp size={18} className="text-emerald-600" />
          </div>
          {barChart(
            last7Days.map((d) => ({ label: d.label, value: d.total, color: 'bg-blue-600' })),
            maxDay
          )}
        </div>

        <div className="card p-5">
          <h2 className="font-display font-semibold text-navy-900 mb-4">
            Revenue by Vehicle Type
          </h2>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div
              className="relative w-40 h-40 rounded-full shrink-0"
              style={{ background: `conic-gradient(#2563eb 0% ${carPct}%, #06b6d4 ${carPct}% 100%)` }}
            >
              <div className="absolute inset-2.5 bg-white rounded-full flex flex-col items-center justify-center">
                <span className="font-display text-xl font-bold text-navy-900">{formatCurrency(totalRevenue)}</span>
                <span className="text-[11px] text-slate-500 uppercase tracking-wide">total revenue</span>
              </div>
            </div>
            <div className="space-y-3 w-full">
              {[
                { label: 'Cars', pct: carPct, revenue: carRevenue, dot: 'bg-blue-600' },
                { label: 'Bikes', pct: bikePct, revenue: bikeRevenue, dot: 'bg-cyan-500' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3 text-sm">
                  <span className="inline-flex items-center gap-2 font-medium text-navy-800">
                    <span className={`w-3 h-3 rounded ${row.dot}`} /> {row.label}
                  </span>
                  <span className="text-slate-500">
                    {formatCurrency(row.revenue)} ({row.pct}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mt-6">
        <div className="card p-5">
          <h2 className="font-display font-semibold text-navy-900 mb-4">
            Vehicle Statistics (Completed Sessions)
          </h2>
          <div className="space-y-4">
            {(['car', 'bike'] as VehicleType[]).map((type) => {
              const count = byType(type).length;
              const pct = Math.round((count / totalSessions) * 100);
              return (
                <div key={type}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-medium text-navy-800 capitalize inline-flex items-center gap-1.5">
                      {type === 'car' ? <CarFront size={15} /> : <Bike size={15} />}
                      {type === 'car' ? 'Cars' : 'Bikes'}
                    </span>
                    <span className="text-slate-500">
                      {count} sessions ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${type === 'car' ? 'bg-blue-600' : 'bg-cyan-500'} transition-all duration-700`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-xl bg-slate-50 p-3.5 text-center">
                <p className="text-lg font-display font-bold text-navy-900">
                  {formatCurrency(totalRevenue / totalSessions)}
                </p>
                <p className="text-[11px] text-slate-500 uppercase tracking-wide">
                  Avg. fee per session
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5 text-center">
                <p className="text-lg font-display font-bold text-navy-900">
                  {stats.activeByVehicle.car + stats.activeByVehicle.bike}
                </p>
                <p className="text-[11px] text-slate-500 uppercase tracking-wide">
                  Currently parked
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-display font-semibold text-navy-900 mb-4">
            Parking Availability
          </h2>
          <div className="space-y-5">
            {[
              {
                label: 'Overall lot',
                ...stats.carStats,
                available: stats.availableSlots,
                total: stats.totalSlots,
                occupied: stats.occupiedSlots,
                color: 'bg-blue-600',
              },
              { label: 'Car slots (20)', ...stats.carStats, color: 'bg-blue-600' },
              { label: 'Bike slots (20)', ...stats.bikeStats, color: 'bg-cyan-500' },
            ].map((row) => {
              const pct = Math.round((row.occupied / row.total) * 100);
              return (
                <div key={row.label}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-medium text-navy-800">{row.label}</span>
                    <span className="text-slate-500">
                      {row.available} free / {row.occupied} occupied
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${row.color} transition-all duration-700`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="rounded-xl bg-navy-900 text-white p-3.5 text-center">
                <p className="text-lg font-display font-bold">{stats.totalSlots}</p>
                <p className="text-[11px] opacity-70 uppercase tracking-wide">Total slots</p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3.5 text-center">
                <p className="text-lg font-display font-bold text-emerald-600">
                  {stats.availableSlots}
                </p>
                <p className="text-[11px] text-emerald-700 uppercase tracking-wide">Available</p>
              </div>
              <div className="rounded-xl bg-red-50 p-3.5 text-center">
                <p className="text-lg font-display font-bold text-red-600">
                  {stats.occupiedSlots}
                </p>
                <p className="text-[11px] text-red-700 uppercase tracking-wide">Occupied</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
