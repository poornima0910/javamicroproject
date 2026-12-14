import { Printer } from 'lucide-react';
import type { ParkingTicket } from '@/lib/types';
import {
  calculateFee,
  formatCurrency,
  formatDateTime,
  formatDuration,
} from '@/lib/types';

interface ReceiptProps {
  ticket: ParkingTicket;
}

export default function Receipt({ ticket }: ReceiptProps) {
  const fee = ticket.fee ?? calculateFee(ticket.vehicle_type, ticket.entry_time, new Date().toISOString());
  const durationHours = Math.max(
    1,
    Math.ceil((new Date(ticket.exit_time ?? Date.now()).getTime() - new Date(ticket.entry_time).getTime()) / 3600000)
  );

  return (
    <div>
      <div className="print-area border-2 border-dashed border-navy-200 rounded-xl p-6 bg-slate-50">
        <div className="text-center border-b border-dashed border-navy-200 pb-4">
          <p className="font-display font-bold text-xl text-navy-900 tracking-wide">SMART PARK</p>
          <p className="text-xs text-slate-500 mt-1">Parking Receipt</p>
        </div>
        <div className="text-center py-4 border-b border-dashed border-navy-200">
          <p className="text-xs text-slate-500 uppercase tracking-wide">Ticket ID</p>
          <p className="font-mono font-bold text-lg text-blue-700">{ticket.ticket_id}</p>
        </div>
        <dl className="text-sm py-4 space-y-2.5">
          {[
            ['Owner Name', ticket.owner_name],
            ['Vehicle Number', ticket.vehicle_number],
            ['Vehicle Type', ticket.vehicle_type === 'car' ? 'Car' : 'Bike'],
            ['Mobile Number', ticket.mobile_number],
            ['Slot Number', ticket.slot_number],
            ['Entry Time', formatDateTime(ticket.entry_time)],
            ['Exit Time', ticket.exit_time ? formatDateTime(ticket.exit_time) : '-'],
            ['Duration', formatDuration(ticket.entry_time, ticket.exit_time)],
            ['Rate', `${formatCurrency(ticket.vehicle_type === 'car' ? 20 : 10)} / hour`],
            ['Hours Billed', `${durationHours} hr`],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-slate-500">{label}</dt>
              <dd className="font-semibold text-navy-900 text-right">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex justify-between items-center border-t-2 border-navy-900 pt-4 mt-2">
          <span className="font-display font-bold text-navy-900">Total Fee</span>
          <span className="font-display font-bold text-2xl text-blue-700">{formatCurrency(fee)}</span>
        </div>
        <p className="text-center text-[11px] text-slate-400 mt-4">
          Thank you for parking with SMART PARK. Please keep this receipt.
        </p>
      </div>
      <div className="mt-5 flex justify-end no-print">
        <button onClick={() => window.print()} className="btn-primary">
          <Printer size={16} /> Print Receipt
        </button>
      </div>
    </div>
  );
}
