import java.time.LocalDateTime;
import java.time.Duration;
import java.time.format.DateTimeFormatter;

/**
 * ParkingTicket.java - One parking session: entry, exit and fee calculation.
 * Demonstrates encapsulation and uses Java time classes for duration.
 */
public class ParkingTicket {

    private static int counter = 1000;

    private final String ticketId;
    private final Vehicle vehicle;
    private final String slotNumber;
    private final LocalDateTime entryTime;
    private LocalDateTime exitTime;

    public ParkingTicket(Vehicle vehicle, String slotNumber, LocalDateTime entryTime) {
        counter++;
        this.ticketId = "TK-" + counter;
        this.vehicle = vehicle;
        this.slotNumber = slotNumber;
        this.entryTime = entryTime;
        this.exitTime = null;
    }

    /** Duration in minutes between entry and exit (or now if still parked). */
    public long getDurationMinutes() {
        LocalDateTime end = (exitTime != null) ? exitTime : LocalDateTime.now();
        return Duration.between(entryTime, end).toMinutes();
    }

    /**
     * Hours billed: partial hours round UP to the next hour,
     * with a minimum charge of one hour.
     */
    public long getHoursBilled() {
        long minutes = getDurationMinutes();
        long hours = minutes / 60;
        if (minutes % 60 != 0) {
            hours++; // round up partial hour
        }
        return Math.max(1, hours);
    }

    /** Fee = billed hours x vehicle rate (polymorphic call). */
    public double calculateFee() {
        return getHoursBilled() * vehicle.getRatePerHour();
    }

    public String getEntryTimeFormatted() {
        return entryTime.format(DateTimeFormatter.ofPattern("dd-MM-yyyy hh:mm a"));
    }

    public String getExitTimeFormatted() {
        if (exitTime == null) return "still parked";
        return exitTime.format(DateTimeFormatter.ofPattern("dd-MM-yyyy hh:mm a"));
    }

    public String getTicketId() { return ticketId; }
    public Vehicle getVehicle() { return vehicle; }
    public String getSlotNumber() { return slotNumber; }
    public LocalDateTime getEntryTime() { return entryTime; }
    public LocalDateTime getExitTime() { return exitTime; }
    public void setExitTime(LocalDateTime exitTime) { this.exitTime = exitTime; }
}
