import { supabase } from './supabase';
import type { ParkingSlot, ParkingTicket, VehicleType } from './types';

export async function fetchSlots(): Promise<ParkingSlot[]> {
  const { data, error } = await supabase
    .from('parking_slots')
    .select('*')
    .order('slot_number');
  if (error) throw new Error('Could not load parking slots: ' + error.message);
  return data ?? [];
}

export async function fetchTickets(): Promise<ParkingTicket[]> {
  const { data, error } = await supabase
    .from('parking_tickets')
    .select('*')
    .order('entry_time', { ascending: false });
  if (error) throw new Error('Could not load parking history: ' + error.message);
  return data ?? [];
}

export async function setSlotAvailability(slotNumber: string, isAvailable: boolean): Promise<void> {
  const { error } = await supabase
    .from('parking_slots')
    .update({ is_available: isAvailable })
    .eq('slot_number', slotNumber);
  if (error) throw new Error('Could not update the slot: ' + error.message);
}

export async function clearHistory(): Promise<void> {
  const { error } = await supabase.from('parking_tickets').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (error) throw new Error('Could not clear history: ' + error.message);
  const { error: freeErr } = await supabase
    .from('parking_slots')
    .update({ is_occupied: false });
  if (freeErr) throw new Error('History cleared, but freeing slots failed: ' + freeErr.message);
}

function generateTicketId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 4; i++) rand += chars[Math.floor(Math.random() * chars.length)];
  const now = new Date();
  const ymd = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('');
  return `TK-${ymd}-${rand}`;
}

export interface EntryInput {
  ownerName: string;
  vehicleNumber: string;
  vehicleType: VehicleType;
  mobileNumber: string;
  entryTime?: string;
}

function friendlyEntryError(message: string): string {
  if (message.includes('one_active_ticket_per_vehicle')) {
    return 'This vehicle is already parked. Duplicate active entries are not allowed.';
  }
  if (message.includes('one_active_ticket_per_slot')) {
    return 'That slot was just taken by another vehicle. Please try again.';
  }
  return 'Could not park the vehicle: ' + message;
}

/**
 * Vehicle entry: allocates the lowest-numbered free slot of the matching type
 * and creates a ticket. The database blocks duplicate active vehicles and
 * double slot allocation, so this is safe even with two operators at once.
 */
export async function parkVehicle(input: EntryInput): Promise<ParkingTicket> {
  const { data: freeSlots, error: slotErr } = await supabase
    .from('parking_slots')
    .select('*')
    .eq('slot_type', input.vehicleType)
    .eq('is_occupied', false)
    .eq('is_available', true)
    .order('slot_number');
  if (slotErr) throw new Error('Could not find a free slot: ' + slotErr.message);
  if (!freeSlots || freeSlots.length === 0) {
    throw new Error(
      input.vehicleType === 'car'
        ? 'Sorry, all 20 car slots are full.'
        : 'Sorry, all 20 bike slots are full.'
    );
  }

  const slot = freeSlots[0] as ParkingSlot;
  const { data: ticket, error: insertErr } = await supabase
    .from('parking_tickets')
    .insert({
      ticket_id: generateTicketId(),
      owner_name: input.ownerName,
      vehicle_number: input.vehicleNumber,
      vehicle_type: input.vehicleType,
      mobile_number: input.mobileNumber,
      slot_number: slot.slot_number,
      entry_time: input.entryTime ?? new Date().toISOString(),
    })
    .select()
    .single();

  if (insertErr || !ticket) {
    throw new Error(friendlyEntryError(insertErr?.message ?? 'Unknown error'));
  }

  const { error: occupyErr } = await supabase
    .from('parking_slots')
    .update({ is_occupied: true })
    .eq('slot_number', slot.slot_number);
  if (occupyErr) throw new Error('Vehicle parked, but slot update failed: ' + occupyErr.message);

  return ticket as ParkingTicket;
}

export interface ExitResult {
  ticket: ParkingTicket;
  durationHours: number;
}

/** Vehicle exit: sets exit time, calculates the fee and frees the slot. */
export async function exitVehicle(ticket: ParkingTicket): Promise<ExitResult> {
  const exitTime = new Date().toISOString();
  const entryTime = new Date(ticket.entry_time).getTime();
  const hours = Math.max(1, Math.ceil((Date.now() - entryTime) / (1000 * 60 * 60)));
  const rate = ticket.vehicle_type === 'car' ? 20 : 10;
  const fee = hours * rate;

  const { data: updated, error: updateErr } = await supabase
    .from('parking_tickets')
    .update({ exit_time: exitTime, fee })
    .eq('id', ticket.id)
    .select()
    .single();
  if (updateErr || !updated) {
    throw new Error('Could not complete the exit: ' + (updateErr?.message ?? 'Unknown error'));
  }

  const { error: freeErr } = await supabase
    .from('parking_slots')
    .update({ is_occupied: false })
    .eq('slot_number', ticket.slot_number);
  if (freeErr) throw new Error('Exit recorded, but freeing the slot failed: ' + freeErr.message);

  return { ticket: updated as ParkingTicket, durationHours: hours };
}
