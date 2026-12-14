import java.util.ArrayList;

/**
 * ParkingHistory.java - Stores every completed parking record (ArrayList).
 */
public class ParkingHistory {

    private final ArrayList<ParkingTicket> records;

    public ParkingHistory() {
        records = new ArrayList<ParkingTicket>();
    }

    public void addRecord(ParkingTicket ticket) {
        if (ticket != null) {
            records.add(ticket);
        }
    }

    public ArrayList<ParkingTicket> getRecords() {
        return records;
    }

    /** Find the still-parked ticket for a vehicle number or ticket ID. */
    public ParkingTicket findActiveTicket(String query) {
        String q = query.trim();
        for (ParkingTicket t : records) {
            if (t.getExitTime() == null
                    && (t.getTicketId().equalsIgnoreCase(q)
                        || t.getVehicle().getVehicleNumber().equalsIgnoreCase(q))) {
                return t;
            }
        }
        return null;
    }

    /** Find any ticket (parked or completed) by ticket ID or vehicle number. */
    public ParkingTicket findAnyTicket(String query) {
        String q = query.trim();
        for (ParkingTicket t : records) {
            if (t.getTicketId().equalsIgnoreCase(q)
                    || t.getVehicle().getVehicleNumber().equalsIgnoreCase(q)) {
                return t;
            }
        }
        return null;
    }

    public int getCompletedCount() {
        int count = 0;
        for (ParkingTicket t : records) {
            if (t.getExitTime() != null) count++;
        }
        return count;
    }

    public double getTotalRevenue() {
        double total = 0;
        for (ParkingTicket t : records) {
            if (t.getExitTime() != null) {
                total += t.calculateFee();
            }
        }
        return total;
    }
}
