/** ParkingSlot.java - One parking slot in the lot. */
public class ParkingSlot {

    private final String slotNumber;
    private final String slotType;   // "car" or "bike"
    private boolean occupied;
    private String parkedVehicleNumber;

    public ParkingSlot(String slotNumber, String slotType) {
        this.slotNumber = slotNumber;
        this.slotType = slotType;
        this.occupied = false;
        this.parkedVehicleNumber = null;
    }

    public boolean isAvailable() {
        return !occupied;
    }

    public void occupy(String vehicleNumber) {
        this.occupied = true;
        this.parkedVehicleNumber = vehicleNumber;
    }

    public void vacate() {
        this.occupied = false;
        this.parkedVehicleNumber = null;
    }

    public String getSlotNumber() { return slotNumber; }
    public String getSlotType() { return slotType; }
    public boolean isOccupied() { return occupied; }
    public String getParkedVehicleNumber() { return parkedVehicleNumber; }
}
