import { useState } from 'react';
import { CarFront, Bike, TicketCheck, Loader2 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import type { ParkingTicket, VehicleType } from '@/lib/types';
import { formatCurrency, formatDateTime } from '@/lib/types';

interface Props {
  open: boolean;
  onClose: () => void;
  ticket: ParkingTicket | null;
}

export default function TicketModal({ open, onClose, ticket }: Props) {
  const [copied, setCopied] = useState(false);

  if (!ticket) return null;

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(ticket.ticket_id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Parking Ticket Generated">
      <div className="text-center">
        <div className="mx-auto w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center">
          <TicketCheck size={32} className="text-emerald-600" />
        </div>
        <p className="text-sm text-slate-500 mt-3">
          Vehicle parked successfully. Share this ticket ID with the vehicle owner.
        </p>
      </div>

      <div className="mt-5 border-2 border-dashed border-navy-200 rounded-xl p-5 bg-slate-50">
        <p className="text-center text-xs uppercase tracking-wide text-slate-500">Ticket ID</p>
        <button
          onClick={copyId}
          title="Click to copy"
          className="block mx-auto mt-1 font-mono font-bold text-xl text-blue-700 hover:text-blue-800 transition"
        >
          {ticket.ticket_id}
        </button>
        {copied && (
          <p className="text-center text-[11px] text-emerald-600 mt-1">Copied to clipboard</p>
        )}

        <dl className="mt-4 pt-4 border-t border-dashed border-navy-200 text-sm space-y-2.5">
          {[
            ['Owner', ticket.owner_name],
            ['Vehicle Number', ticket.vehicle_number],
            ['Vehicle Type', ticket.vehicle_type === 'car' ? 'Car' : 'Bike'],
            ['Mobile', ticket.mobile_number],
            ['Allotted Slot', ticket.slot_number],
            ['Entry Time', formatDateTime(ticket.entry_time)],
            ['Rate', `${formatCurrency(ticket.vehicle_type === 'car' ? 20 : 10)} / hour`],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-slate-500">{label}</dt>
              <dd className="font-semibold text-navy-900 text-right">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-5 flex gap-3">
        <button onClick={onClose} className="btn-ghost flex-1">
          Close
        </button>
        <button onClick={onClose} className="btn-primary flex-1">
          Done
        </button>
      </div>
    </Modal>
  );
}

export function VehicleTypeBadge({ type }: { type: VehicleType }) {
  const isCar = type === 'car';
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
        isCar ? 'bg-blue-50 text-blue-700' : 'bg-cyan-50 text-cyan-700'
      }`}
    >
      {isCar ? <CarFront size={12} /> : <Bike size={12} />}
      {isCar ? 'Car' : 'Bike'}
    </span>
  );
}

export function Spinner({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Loader2 size={16} className="animate-spin" />
      {label}
    </span>
  );
}
