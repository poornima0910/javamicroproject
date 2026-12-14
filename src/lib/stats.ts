import type { ParkingSlot, ParkingTicket, VehicleType } from '@/lib/types';

export interface DashboardStats {
  totalSlots: number;
  availableSlots: number;
  occupiedSlots: number;
  totalParked: number;
  todayRevenue: number;
  carStats: { total: number; available: number; occupied: number };
  bikeStats: { total: number; available: number; occupied: number };
  activeByVehicle: { car: number; bike: number };
}

export function computeStats(
  slots: ParkingSlot[],
  tickets: ParkingTicket[]
): DashboardStats {
  const occupied = slots.filter((s) => s.is_occupied);
  const carSlots = slots.filter((s) => s.slot_type === 'car');
  const bikeSlots = slots.filter((s) => s.slot_type === 'bike');
  const active = tickets.filter((t) => !t.exit_time);
  const usable = slots.filter((s) => s.is_available);

  const today = new Date();
  const todayRevenue = tickets
    .filter((t) => {
      if (!t.exit_time || t.fee == null) return false;
      const exit = new Date(t.exit_time);
      return (
        exit.getDate() === today.getDate() &&
        exit.getMonth() === today.getMonth() &&
        exit.getFullYear() === today.getFullYear()
      );
    })
    .reduce((sum, t) => sum + (t.fee ?? 0), 0);

  const countBy = (type: VehicleType) => active.filter((t) => t.vehicle_type === type).length;

  return {
    totalSlots: slots.length,
    availableSlots: usable.length - occupied.filter((s) => s.is_available).length,
    occupiedSlots: occupied.length,
    totalParked: active.length,
    todayRevenue,
    carStats: {
      total: carSlots.length,
      available: carSlots.filter((s) => !s.is_occupied && s.is_available).length,
      occupied: carSlots.filter((s) => s.is_occupied).length,
    },
    bikeStats: {
      total: bikeSlots.length,
      available: bikeSlots.filter((s) => !s.is_occupied && s.is_available).length,
      occupied: bikeSlots.filter((s) => s.is_occupied).length,
    },
    activeByVehicle: { car: countBy('car'), bike: countBy('bike') },
  };
}
