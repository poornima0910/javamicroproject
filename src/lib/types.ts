export type VehicleType = 'car' | 'bike';

export interface ParkingSlot {
  id: string;
  slot_number: string;
  slot_type: VehicleType;
  is_occupied: boolean;
  is_available: boolean;
}

export interface ParkingTicket {
  id: string;
  ticket_id: string;
  owner_name: string;
  vehicle_number: string;
  vehicle_type: VehicleType;
  mobile_number: string;
  slot_number: string;
  entry_time: string;
  exit_time: string | null;
  fee: number | null;
}

/** Tariff: Car Rs.20/hour, Bike Rs.10/hour. Partial hours are charged as a full hour. */
export const PARKING_RATES: Record<VehicleType, number> = { car: 20, bike: 10 };

export function calculateFee(vehicleType: VehicleType, entryTime: string, exitTime: string): number {
  const ms = Math.max(0, new Date(exitTime).getTime() - new Date(entryTime).getTime());
  const hours = Math.max(1, Math.ceil(ms / (1000 * 60 * 60)));
  return hours * PARKING_RATES[vehicleType];
}

export function formatDuration(entryTime: string, exitTime?: string | null): string {
  const start = new Date(entryTime).getTime();
  const end = exitTime ? new Date(exitTime).getTime() : Date.now();
  const mins = Math.max(0, Math.floor((end - start) / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} min`;
  return `${h} hr ${m} min`;
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatCurrency(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function toDatetimeLocal(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
