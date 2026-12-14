import { useMemo, useState } from 'react';
import { Search, LogOut, ReceiptText, Loader2, CircleAlert } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Receipt from '@/components/ui/Receipt';
import { exitVehicle } from '@/lib/parkingApi';
import type { ParkingTicket } from '@/lib/types';
import {
  formatCurrency,
  formatDateTime,
  formatDuration,
  calculateFee,
} from '@/lib/types';

interface ExitProps {
  tickets: ParkingTicket[];
  refresh: () => Promise<void>;
  onNotify: (message: string, type: 'success' | 'error') => void;
}

export default function VehicleExit({ tickets, refresh, onNotify }: ExitProps) {
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [match, setMatch] = useState<ParkingTicket | null>(null);
  const [selected, setSelected] = useState<ParkingTicket | null>(null);
  const [processing, setProcessing] = useState(false);

  const activeTickets = useMemo(() => tickets.filter((t) => !t.exit_time), [tickets]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim().toUpperCase();
    const flat = q.replace(/\s/g, '');
    const found =
      activeTickets.find((t) => t.ticket_id.toUpperCase() === q) ??
      activeTickets.find(
        (t) => t.vehicle_number.replace(/\s/g, '').toUpperCase() === flat
      ) ??
      null;
    setMatch(found);
    setSearched(true);
  };

  const projectedFee = selected
    ? calculateFee(selected.vehicle_type, selected.entry_time, new Date().toISOString())
    : 0;

  const onConfirmExit = async () => {
    if (!selected) return;
    setProcessing(true);
    try {
      const exited = await exitVehicle(selected);
      await refresh();
      setSelected(exited.ticket);
      onNotify(
        `Vehicle ${exited.ticket.vehicle_number} exited. Fee collected: ${formatCurrency(exited.ticket.fee ?? 0)}.`,
        'success'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Exit failed.', 'error');
      await refresh();
      setSelected(null);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-bold text-navy-900">Vehicle Exit</h1>
        <p className="text-sm text-slate-500 mt-1">
          Search a parked vehicle by ticket ID or vehicle number to check it out.
        </p>
      </header>

      <div className="max-w-2xl">
        <form className="card p-6" onSubmit={onSearch}>
          <label className="label" htmlFor="exitSearch">
            Ticket ID or Vehicle Number
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="exitSearch"
                className="input pl-10 font-mono uppercase"
                placeholder="e.g. TK-20251213-A1KZ or MH12AB1234"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value.toUpperCase());
                  setSearched(false);
                }}
              />
            </div>
            <button type="submit" className="btn-secondary">
              <Search size={16} /> Search
            </button>
          </div>

          {searched && !match && (
            <div className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3.5 text-sm text-red-700">
              <CircleAlert size={18} className="shrink-0 mt-0.5" />
              <span>
                No currently parked vehicle matches "{query.trim()}". Check the ticket ID or vehicle
                number, or the vehicle may have already exited.
              </span>
            </div>
          )}
        </form>

        {match && (
          <div className="card p-6 mt-6 animate-slide-up">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">Vehicle</p>
                <p className="font-mono font-bold text-xl text-navy-900">{match.vehicle_number}</p>
                <p className="text-sm text-slate-500 mt-0.5">
                  {match.owner_name} &middot; {match.mobile_number}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-wide text-slate-500">Slot</p>
                <p className="font-display font-bold text-xl text-blue-700">{match.slot_number}</p>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5 text-sm">
              <div className="rounded-lg bg-slate-50 p-3.5">
                <dt className="text-xs text-slate-500">Ticket ID</dt>
                <dd className="font-mono font-semibold text-navy-900 mt-0.5">{match.ticket_id}</dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-3.5">
                <dt className="text-xs text-slate-500">Entry Time</dt>
                <dd className="font-semibold text-navy-900 mt-0.5">
                  {formatDateTime(match.entry_time)}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-3.5">
                <dt className="text-xs text-slate-500">Duration So Far</dt>
                <dd className="font-semibold text-navy-900 mt-0.5">
                  {formatDuration(match.entry_time)}
                </dd>
              </div>
              <div className="rounded-lg bg-blue-50 p-3.5">
                <dt className="text-xs text-blue-600">Parking Fee (payable)</dt>
                <dd className="font-display font-bold text-lg text-blue-700 mt-0.5">
                  {formatCurrency(projectedFee)}
                </dd>
              </div>
            </dl>

            <button onClick={() => setSelected(match)} className="btn-danger w-full mt-5">
              <LogOut size={16} /> Exit Vehicle &amp; Generate Receipt
            </button>
          </div>
        )}
      </div>

      <Modal
        open={selected !== null}
        onClose={() => !processing && setSelected(null)}
        title="Vehicle Exit"
        wide
      >
        {selected && processing && (
          <div className="flex items-center justify-center gap-2 py-10 text-slate-500">
            <Loader2 size={20} className="animate-spin" /> Processing exit...
          </div>
        )}
        {selected && !processing && !selected.exit_time && (
          <div>
            <div className="flex items-start gap-3 rounded-lg bg-amber-50 border border-amber-200 p-4 text-sm text-amber-800">
              <CircleAlert size={18} className="shrink-0 mt-0.5" />
              <span>
                Confirm exit for <b>{selected.vehicle_number}</b> from slot{' '}
                <b>{selected.slot_number}</b>? Fee of{' '}
                <b>
                  {formatCurrency(
                    calculateFee(selected.vehicle_type, selected.entry_time, new Date().toISOString())
                  )}
                </b>{' '}
                applies and the slot becomes available again.
              </span>
            </div>
            <div className="mt-5 flex gap-3">
              <button onClick={() => setSelected(null)} className="btn-ghost flex-1">
                Cancel
              </button>
              <button onClick={onConfirmExit} className="btn-danger flex-1">
                <LogOut size={16} /> Confirm Exit
              </button>
            </div>
          </div>
        )}
        {selected && !processing && selected.exit_time && (
          <div>
            <div className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 p-3.5 text-sm text-emerald-700 mb-5">
              <ReceiptText size={18} />
              Exit completed. The slot is available again. Receipt is ready to print.
            </div>
            <Receipt ticket={selected} />
          </div>
        )}
      </Modal>
    </div>
  );
}
