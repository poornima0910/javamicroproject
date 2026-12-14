import { useMemo, useState } from 'react';
import { CarFront, Bike, LogIn, RotateCcw, CalendarClock } from 'lucide-react';
import TicketModal, { Spinner } from '@/components/TicketModal';
import type { ParkingSlot, ParkingTicket, VehicleType } from '@/lib/types';
import { parkVehicle } from '@/lib/parkingApi';
import { PARKING_RATES, toDatetimeLocal } from '@/lib/types';
import { computeStats } from '@/lib/stats';

interface EntryProps {
  slots: ParkingSlot[];
  refresh: () => Promise<void>;
  onNotify: (message: string, type: 'success' | 'error') => void;
}

interface FormState {
  ownerName: string;
  vehicleNumber: string;
  vehicleType: VehicleType;
  mobileNumber: string;
  entryTime: string;
}

const EMPTY_FORM: FormState = {
  ownerName: '',
  vehicleNumber: '',
  vehicleType: 'car',
  mobileNumber: '',
  entryTime: toDatetimeLocal(new Date()),
};

type FormErrors = Partial<Record<keyof FormState, string>>;

function validate(form: FormState): FormErrors {
  const errors: FormErrors = {};
  if (form.ownerName.trim().length < 3) {
    errors.ownerName = 'Owner name must be at least 3 characters.';
  }
  const vn = form.vehicleNumber.trim().toUpperCase();
  if (vn.length < 4) {
    errors.vehicleNumber = 'Enter a valid vehicle number (e.g. MH12 AB 1234).';
  } else if (!/^[A-Z0-9][A-Z0-9\s-]{3,15}$/.test(vn)) {
    errors.vehicleNumber = 'Only letters, digits, spaces and dashes are allowed.';
  }
  if (!/^[6-9]\d{9}$/.test(form.mobileNumber.trim())) {
    errors.mobileNumber = 'Enter a valid 10-digit mobile number starting 6-9.';
  }
  if (!form.entryTime) {
    errors.entryTime = 'Entry date and time is required.';
  } else {
    const chosen = new Date(form.entryTime);
    if (Number.isNaN(chosen.getTime())) {
      errors.entryTime = 'Enter a valid date and time.';
    } else if (chosen.getTime() > Date.now()) {
      errors.entryTime = 'Entry time cannot be in the future.';
    }
  }
  return errors;
}

export default function Entry({ slots, refresh, onNotify }: EntryProps) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [issuedTicket, setIssuedTicket] = useState<ParkingTicket | null>(null);

  const stats = useMemo(() => computeStats(slots, []), [slots]);
  const freeOfType = (type: VehicleType) =>
    type === 'car' ? stats.carStats.available : stats.bikeStats.available;

  const set = (key: keyof FormState, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validate(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      const ticket = await parkVehicle({
        ownerName: form.ownerName.trim(),
        vehicleNumber: form.vehicleNumber.trim().toUpperCase(),
        vehicleType: form.vehicleType,
        mobileNumber: form.mobileNumber.trim(),
        entryTime: form.entryTime ? new Date(form.entryTime).toISOString() : undefined,
      });
      await refresh();
      setIssuedTicket(ticket);
      setForm(EMPTY_FORM);
      onNotify(`Vehicle ${ticket.vehicle_number} parked at slot ${ticket.slot_number}.`, 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to park vehicle.', 'error');
      await refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-bold text-navy-900">Vehicle Entry</h1>
        <p className="text-sm text-slate-500 mt-1">
          Register an incoming vehicle. A free slot is allotted automatically.
        </p>
      </header>

      <div className="max-w-2xl">
        <div className="grid grid-cols-2 gap-4 mb-6">
          {(['car', 'bike'] as VehicleType[]).map((type) => {
            const free = freeOfType(type);
            const Icon = type === 'car' ? CarFront : Bike;
            return (
              <div
                key={type}
                className={`card p-4 flex items-center gap-3 transition ${
                  form.vehicleType === type ? 'ring-2 ring-blue-500' : ''
                }`}
              >
                <div
                  className={`p-2.5 rounded-lg ${
                    type === 'car' ? 'bg-blue-50 text-blue-600' : 'bg-cyan-50 text-cyan-600'
                  }`}
                >
                  <Icon size={22} />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">
                    {type === 'car' ? 'Car' : 'Bike'} slots free
                  </p>
                  <p className="font-display text-xl font-bold text-navy-900">
                    {free}{' '}
                    <span className="text-sm font-normal text-slate-400">/ 20</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={onSubmit} className="card p-6 space-y-5" noValidate>
          <div>
            <label className="label" htmlFor="ownerName">
              Owner Name <span className="text-red-500">*</span>
            </label>
            <input
              id="ownerName"
              className={`input ${errors.ownerName ? 'input-error' : ''}`}
              placeholder="e.g. Rahul Sharma"
              value={form.ownerName}
              onChange={(e) => set('ownerName', e.target.value)}
              disabled={submitting}
            />
            {errors.ownerName && <p className="error-text">{errors.ownerName}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="label" htmlFor="vehicleNumber">
                Vehicle Number <span className="text-red-500">*</span>
              </label>
              <input
                id="vehicleNumber"
                className={`input font-mono uppercase ${errors.vehicleNumber ? 'input-error' : ''}`}
                placeholder="e.g. MH12 AB 1234"
                value={form.vehicleNumber}
                onChange={(e) => set('vehicleNumber', e.target.value.toUpperCase())}
                disabled={submitting}
              />
              {errors.vehicleNumber && <p className="error-text">{errors.vehicleNumber}</p>}
            </div>

            <div>
              <label className="label" htmlFor="mobileNumber">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <input
                id="mobileNumber"
                className={`input ${errors.mobileNumber ? 'input-error' : ''}`}
                placeholder="10-digit mobile number"
                inputMode="numeric"
                maxLength={10}
                value={form.mobileNumber}
                onChange={(e) => set('mobileNumber', e.target.value.replace(/\D/g, ''))}
                disabled={submitting}
              />
              {errors.mobileNumber && <p className="error-text">{errors.mobileNumber}</p>}
            </div>
          </div>

          <div>
            <label className="label" htmlFor="entryTime">
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock size={14} /> Entry Date &amp; Time
              </span>
            </label>
            <input
              id="entryTime"
              type="datetime-local"
              className={`input ${errors.entryTime ? 'input-error' : ''}`}
              value={form.entryTime}
              max={toDatetimeLocal(new Date())}
              onChange={(e) => set('entryTime', e.target.value)}
              disabled={submitting}
            />
            {errors.entryTime && <p className="error-text">{errors.entryTime}</p>}
          </div>

          <div>
            <span className="label">
              Vehicle Type <span className="text-red-500">*</span>
            </span>
            <div className="grid grid-cols-2 gap-3">
              {(['car', 'bike'] as VehicleType[]).map((type) => {
                const Icon = type === 'car' ? CarFront : Bike;
                const selected = form.vehicleType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => set('vehicleType', type)}
                    className={`flex items-center justify-center gap-2 rounded-lg border-2 px-4 py-3 text-sm font-semibold transition-all ${
                      selected
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 text-slate-500 hover:border-slate-300'
                    }`}
                    disabled={submitting}
                  >
                    <Icon size={18} />
                    {type === 'car' ? 'Car' : 'Bike'}
                    <span className="text-xs font-normal text-slate-400">
                      ({PARKING_RATES[type]}/hr)
                    </span>
                  </button>
                );
              })}
            </div>
            {freeOfType(form.vehicleType) === 0 && (
              <p className="error-text">
                All {form.vehicleType === 'car' ? 'car' : 'bike'} slots are full. Exit a vehicle or
                choose the other type.
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setForm(EMPTY_FORM);
                setErrors({});
              }}
              disabled={submitting}
            >
              <RotateCcw size={16} /> Reset
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={submitting}>
              {submitting ? (
                <Spinner label="Allocating slot..." />
              ) : (
                <>
                  <LogIn size={16} /> Park Vehicle &amp; Issue Ticket
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <TicketModal
        open={issuedTicket !== null}
        onClose={() => setIssuedTicket(null)}
        ticket={issuedTicket}
      />
    </div>
  );
}
