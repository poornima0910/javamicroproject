import { useMemo, useState } from 'react';
import { Search, History as HistoryIcon, Filter, Trash2 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { clearHistory } from '@/lib/parkingApi';
import type { ParkingTicket } from '@/lib/types';
import { formatCurrency, formatDateTime, formatDuration } from '@/lib/types';
import { VehicleTypeBadge } from '@/components/TicketModal';

interface HistoryProps {
  tickets: ParkingTicket[];
  refresh: () => Promise<void>;
  onNotify?: (message: string, type: 'success' | 'error') => void;
}

type StatusFilter = 'all' | 'active' | 'completed';
type TypeFilter = 'all' | 'car' | 'bike';

export default function ParkingHistory({ tickets, refresh, onNotify }: HistoryProps) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [type, setType] = useState<TypeFilter>('all');
  const [date, setDate] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets
      .filter((t) => {
        if (status === 'active' && t.exit_time) return false;
        if (status === 'completed' && !t.exit_time) return false;
        if (type !== 'all' && t.vehicle_type !== type) return false;
        if (date) {
          const entryDay = new Date(t.entry_time).toDateString();
          const chosenDay = new Date(date + 'T00:00:00').toDateString();
          if (entryDay !== chosenDay) return false;
        }
        if (!q) return true;
        return (
          t.vehicle_number.toLowerCase().includes(q) ||
          t.owner_name.toLowerCase().includes(q) ||
          t.ticket_id.toLowerCase().includes(q) ||
          t.slot_number.toLowerCase().includes(q) ||
          t.mobile_number.includes(q)
        );
      })
      .sort((a, b) => new Date(b.entry_time).getTime() - new Date(a.entry_time).getTime());
  }, [tickets, search, status, type, date]);

  const onClearHistory = async () => {
    setClearing(true);
    try {
      await clearHistory();
      await refresh();
      setConfirmClear(false);
      onNotify?.('Parking history cleared. All slots are free again.', 'success');
    } catch (e) {
      onNotify?.(e instanceof Error ? e.message : 'Could not clear history.', 'error');
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy-900">Parking History</h1>
          <p className="text-sm text-slate-500 mt-1">
            Every parking session: entry, exit, duration and fee. Search and filter to find records.
          </p>
        </div>
        <button onClick={() => setConfirmClear(true)} className="btn-ghost text-red-600 border-red-200 hover:bg-red-50">
          <Trash2 size={16} /> Clear History
        </button>
      </header>

      <div className="card p-4 mb-5 flex flex-col md:flex-row gap-3 md:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-10"
            placeholder="Search by vehicle number, owner, ticket ID, slot or mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <Filter size={16} className="text-slate-400 shrink-0" />
          <input
            type="date"
            className="input w-auto"
            aria-label="Filter by entry date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <select
            className="input w-auto"
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusFilter)}
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>
            <option value="active">Currently parked</option>
            <option value="completed">Completed</option>
          </select>
          <select
            className="input w-auto"
            value={type}
            onChange={(e) => setType(e.target.value as TypeFilter)}
            aria-label="Filter by vehicle type"
          >
            <option value="all">All types</option>
            <option value="car">Cars</option>
            <option value="bike">Bikes</option>
          </select>
          {(date || search || status !== 'all' || type !== 'all') && (
            <button
              className="btn-ghost"
              onClick={() => {
                setDate('');
                setSearch('');
                setStatus('all');
                setType('all');
              }}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-navy-900 text-white text-left">
                <th className="px-4 py-3 font-medium whitespace-nowrap">Ticket ID</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">Vehicle Number</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">Owner</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">Type</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">Slot</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">Entry</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">Exit</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">Duration</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap text-right">Fee</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-center text-slate-400">
                    <HistoryIcon size={28} className="mx-auto mb-2 opacity-50" />
                    No parking records match your search or filters.
                  </td>
                </tr>
              )}
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-blue-700 whitespace-nowrap">
                    {t.ticket_id}
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-navy-900 whitespace-nowrap">
                    {t.vehicle_number}
                  </td>
                  <td className="px-4 py-3 text-navy-800 whitespace-nowrap">{t.owner_name}</td>
                  <td className="px-4 py-3">
                    <VehicleTypeBadge type={t.vehicle_type} />
                  </td>
                  <td className="px-4 py-3 font-semibold text-blue-700 whitespace-nowrap">
                    {t.slot_number}
                  </td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                    {formatDateTime(t.entry_time)}
                  </td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                    {t.exit_time ? formatDateTime(t.exit_time) : '-'}
                  </td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                    {formatDuration(t.entry_time, t.exit_time)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-navy-900 whitespace-nowrap">
                    {t.fee != null ? formatCurrency(t.fee) : '-'}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {t.exit_time ? (
                      <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                        Completed
                      </span>
                    ) : (
                      <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
                        Parked
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-slate-100 text-xs text-slate-500">
          Showing {filtered.length} of {tickets.length} records
        </div>
      </div>

      <Modal open={confirmClear} onClose={() => !clearing && setConfirmClear(false)} title="Clear Parking History">
        <div className="flex items-start gap-3 rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          <Trash2 size={18} className="shrink-0 mt-0.5" />
          <span>
            This will permanently delete <b>all {tickets.length} parking records</b> and free every
            occupied slot. This action cannot be undone.
          </span>
        </div>
        <div className="mt-5 flex gap-3">
          <button onClick={() => setConfirmClear(false)} className="btn-ghost flex-1" disabled={clearing}>
            Cancel
          </button>
          <button onClick={onClearHistory} className="btn-danger flex-1" disabled={clearing}>
            {clearing ? 'Clearing...' : 'Yes, clear everything'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
