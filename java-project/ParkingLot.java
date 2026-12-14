import java.util.ArrayList;

/**
 * ParkingLot.java - Core management: slot arrays, allocation and release.
 * Uses ArrayList for storage and demonstrates encapsulation of business rules.
 */
public class ParkingLot {

    public static final int TOTAL_CAR_SLOTS = 20;
    public static final int TOTAL_BIKE_SLOTS = 20;

    private final ArrayList<ParkingSlot> carSlots;
    private final ArrayList<ParkingSlot> bikeSlots;

    public ParkingLot() {
        carSlots = new ArrayList<ParkingSlot>();
        bikeSlots = new ArrayList<ParkingSlot>();
        for (int i = 1; i <= TOTAL_CAR_SLOTS; i++) {          // loop + string format
            carSlots.add(new ParkingSlot(String.format("C-%02d", i), "car"));
        }
        for (int i = 1; i <= TOTAL_BIKE_SLOTS; i++) {
            bikeSlots.add(new ParkingSlot(String.format("B-%02d", i), "bike"));
        }
    }

    /** Returns the first free slot of the given type, or null when full. */
    public ParkingSlot findFreeSlot(String vehicleType) {
        ArrayList<ParkingSlot> slots = vehicleType.equals("car") ? carSlots : bikeSlots;
        for (ParkingSlot slot : slots) {
            if (slot.isAvailable()) {
                return slot;
            }
        }
        return null;
    }

    /** Allocates a slot for the vehicle; returns null when no slot is free. */
    public ParkingSlot allocateSlot(String vehicleType, String vehicleNumber) {
        ParkingSlot slot = findFreeSlot(vehicleType);
        if (slot != null) {
            slot.occupy(vehicleNumber);
        }
        return slot;
    }

    /** Releases the slot after vehicle exit. */
    public void releaseSlot(String slotNumber) {
        ArrayList<ParkingSlot> all = new ArrayList<ParkingSlot>();
        all.addAll(carSlots);
        all.addAll(bikeSlots);
        for (ParkingSlot slot : all) {
            if (slot.getSlotNumber().equals(slotNumber)) {
                slot.vacate();
            }
        }
    }

    /** Duplicate check: is this vehicle number currently parked? */
    public boolean isVehicleCurrentlyParked(String vehicleNumber) {
        for (ParkingSlot slot : allSlots()) {
            if (slot.isOccupied()
                    && slot.getParkedVehicleNumber().equalsIgnoreCase(vehicleNumber)) {
                return true;
            }
        }
        return false;
    }

    public ArrayList<ParkingSlot> allSlots() {
        ArrayList<ParkingSlot> all = new ArrayList<ParkingSlot>();
        all.addAll(carSlots);
        all.addAll(bikeSlots);
        return all;
    }

    public int getFreeCount(String vehicleType) {
        ArrayList<ParkingSlot> slots = vehicleType.equals("car") ? carSlots : bikeSlots;
        int count = 0;
        for (ParkingSlot slot : slots) {
            if (slot.isAvailable()) count++;
        }
        return count;
    }

    public ArrayList<ParkingSlot> getCarSlots() { return carSlots; }
    public ArrayList<ParkingSlot> getBikeSlots() { return bikeSlots; }
}
