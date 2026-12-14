import { useCallback, useEffect, useState } from 'react';
import { fetchSlots, fetchTickets } from '@/lib/parkingApi';
import type { ParkingSlot, ParkingTicket } from '@/lib/types';

export function useParkingData() {
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [tickets, setTickets] = useState<ParkingTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const [slotList, ticketList] = await Promise.all([fetchSlots(), fetchTickets()]);
      setSlots(slotList);
      setTickets(ticketList);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong while loading data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const activeTickets = tickets.filter((t) => !t.exit_time);

  return { slots, tickets, activeTickets, loading, error, refresh };
}
