import { useMemo, useState } from 'react';
import { CarFront, Bike, CircleCheck, CircleX, Ban, RefreshCcw } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { exitVehicle, setSlotAvailability } from '@/lib/parkingApi';
import type { ParkingSlot, ParkingTicket } from '@/lib/types';
import { formatDateTime, formatDuration } from '@/lib/types';
import { computeStats } from '@/lib/stats';

interface SlotsProps {
  slots: ParkingSlot[];
  tickets: ParkingTicket[];
  refresh: () => Promise<void>;
  onNotify?: (message: string, type: 'success' | 'error') => void;
}

export default function SlotManagement({ slots, tickets, refresh, onNotify }: SlotsProps) {
  const [filter, setFilter] = useState<'all' | 'car' | 'bike'>('all');
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);

  const stats = useMemo(() => computeStats(slots, tickets), [slots, tickets]);
  const activeTicketFor = (slotNumber: string) =>
    tickets.find((t) => !t.exit_time && t.slot_number === slotNumber) ?? null;

  const slotStyle = (slot: ParkingSlot) => {
    if (!slot.is_available) return 'bg-slate-100 border-slate-300 text-slate-400';
    if (slot.is_occupied) return 'bg-red-50 border-red-300 text-red-700';
    return 'bg-emerald-50 border-emerald-300 text-emerald-700';
  };

  const SlotGrid = ({ type }: { type: 'car' | 'bike' }) => {
    const list = slots.filter((s) => s.slot_type === type);
    const s = type === 'car' ? stats.carStats : stats.bikeStats;
    return (
      <div>
        <div className="flex items-center gap-2 mb-3">
          {type === 'car' ? (
            <CarFront size={18} className="text-blue-600" />
          ) : (
            <Bike size={18} className="text-cyan-600" />
          )}
          <h3 className="font-display font-semibold text-navy-900">
            {type === 'car' ? 'Car Slots' : 'Bike Slots'}
          </h3>
          <span className="text-xs text-slate-400">
            ({s.occupied}/{s.total} occupied)
          </span>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2.5">
          {list.map((slot) => {
            const active = activeTicketFor(slot.slot_number);
            return (
              <button
                key={slot.id}
                onClick={() => setSelectedSlot(slot)}
                className={`aspect-square rounded-lg border-2 flex flex-col items-center justify-center gap-0.5 transition-all duration-200 hover:scale-105 hover:shadow-md ${slotStyle(slot)}`}
                title={`Slot ${slot.slot_number} - ${
                  !slot.is_available ? 'Unavailable' : slot.is_occupied ? 'Occupied' : 'Available'
                }`}
              >
                <span className="text-[11px] font-mono font-bold leading-none">
                  {slot.slot_number}
                </span>
                {!slot.is_available ? (
                  <Ban size={14} />
                ) : slot.is_occupied ? (
                  <CircleX size={14} />
                ) : (
                  <CircleCheck size={14} />
                )}
                {slot.is_available && active && (
                  <span className="hidden sm:block text-[9px] font-mono truncate max-w-full px-1 opacity-80">
                    {active.vehicle_number}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="animate-fade-in">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy-900">Parking Slot Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Live status of all 40 slots. Green is available, red is occupied, grey is unavailable
            (out of service). Click a slot for details.
          </p>
        </div>
        <div className="flex gap-2">
          {(['all', 'car', 'bike'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium capitalize transition ${
                filter === f
                  ? 'bg-navy-900 text-white'
                  : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {f === 'all' ? 'All Slots' : f === 'car' ? 'Cars' : 'Bikes'}
            </button>
          ))}
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-5 mb-6 text-sm">
        <span className="inline-flex items-center gap-2">
          <span className="w-4 h-4 rounded border-2 border-emerald-400 bg-emerald-100" />
          Available ({stats.availableSlots})
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-4 h-4 rounded border-2 border-red-400 bg-red-100" />
          Occupied ({stats.occupiedSlots})
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-4 h-4 rounded border-2 border-slate-300 bg-slate-100" />
          Unavailable ({slots.filter((s) => !s.is_available).length})
        </span>
      </div>

      <div className="space-y-8">
        {filter !== 'bike' && <SlotGrid type="car" />}
        {filter !== 'car' && <SlotGrid type="bike" />}
      </div>

      <Modal
        open={selectedSlot !== null}
        onClose={() => setSelectedSlot(null)}
        title={`Slot ${selectedSlot?.slot_number ?? ''}`}
      >
        {selectedSlot && (
          <SlotDetail
            slot={selectedSlot}
            ticket={activeTicketFor(selectedSlot.slot_number)}
            onClose={() => setSelectedSlot(null)}
            refresh={refresh}
            onNotify={onNotify}
          />
        )}
      </Modal>
    </div>
  );
}

function SlotDetail({
  slot,
  ticket,
  onClose,
  refresh,
  onNotify,
}: {
  slot: ParkingSlot;
  ticket: ParkingTicket | null;
  onClose: () => void;
  refresh: () => Promise<void>;
  onNotify?: (message: string, type: 'success' | 'error') => void;
}) {
  const [busy, setBusy] = useState(false);
  const [confirmForce, setConfirmForce] = useState(false);

  const run = async (action: () => Promise<void>, successMessage: string) => {
    setBusy(true);
    try {
      await action();
      await refresh();
      onNotify?.(successMessage, 'success');
      onClose();
    } catch (e) {
      onNotify?.(e instanceof Error ? e.message : 'Action failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const checkOut = () =>
    run(async () => {
      if (ticket) await exitVehicle(ticket);
    }, `Slot ${slot.slot_number} is available again.`);

  const toggleAvailability = () =>
    run(
      () => setSlotAvailability(slot.slot_number, !slot.is_available),
      `Slot ${slot.slot_number} marked ${slot.is_available ? 'unavailable' : 'available'}.`
    );

  const stateLabel = !slot.is_available
    ? 'Unavailable (out of service)'
    : slot.is_occupied
      ? 'Occupied'
      : 'Available';

  return (
    <div>
      <div
        className={`rounded-xl p-4 flex items-center gap-3 ${
          !slot.is_available
            ? 'bg-slate-100 text-slate-600'
            : slot.is_occupied
              ? 'bg-red-50 text-red-700'
              : 'bg-emerald-50 text-emerald-700'
        }`}
      >
        {!slot.is_available ? <Ban size={22} /> : slot.is_occupied ? <CircleX size={22} /> : <CircleCheck size={22} />}
        <div>
          <p className="font-semibold">{stateLabel}</p>
          <p className="text-xs capitalize opacity-80">Type: {slot.slot_type}</p>
        </div>
      </div>

      {ticket && (
        <dl className="text-sm mt-4 space-y-2">
          {[
            ['Ticket ID', ticket.ticket_id],
            ['Owner', ticket.owner_name],
            ['Vehicle Number', ticket.vehicle_number],
            ['Mobile', ticket.mobile_number],
            ['Entry Time', formatDateTime(ticket.entry_time)],
            ['Parked For', formatDuration(ticket.entry_time)],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-slate-500">{label}</dt>
              <dd className="font-semibold text-navy-900 text-right">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-5 space-y-3">
        {slot.is_occupied && ticket && (
          <button onClick={toggleAvailability} className="btn-ghost w-full" disabled={busy}>
            <Ban size={16} /> Mark Unavailable Instead
          </button>
        )}
        {slot.is_occupied && ticket && (
          confirmForce ? (
            <div className="flex gap-3">
              <button onClick={() => setConfirmForce(false)} className="btn-ghost flex-1">
                Keep vehicle
              </button>
              <button onClick={checkOut} className="btn-danger flex-1" disabled={busy}>
                {busy ? 'Processing...' : 'Yes, check out'}
              </button>
            </div>
          ) : (
            <button onClick={() => setConfirmForce(true)} className="btn-danger w-full">
              Check Out This Vehicle
            </button>
          )
        )}
        {!slot.is_occupied && (
          <button onClick={toggleAvailability} className="btn-primary w-full" disabled={busy}>
            <RefreshCcw size={16} />
            {slot.is_available ? 'Mark Unavailable' : 'Mark Available'}
          </button>
        )}
      </div>
    </div>
  );
}
