/**
 * Vehicle.java - Parent class for all vehicles.
 *
 * OOP concepts used: Encapsulation (private fields + getters/setters),
 * constructors, and inheritance base class.
 */
public class Vehicle {

    private String vehicleNumber;
    private String ownerName;
    private String mobileNumber;

    public Vehicle(String vehicleNumber, String ownerName, String mobileNumber) {
        this.vehicleNumber = vehicleNumber;
        this.ownerName = ownerName;
        this.mobileNumber = mobileNumber;
    }

    /** Hourly parking rate. Overridden by Car and Bike (polymorphism). */
    public double getRatePerHour() {
        return 0.0;
    }

    /** Type name shown in menus and reports. Overridden by subclasses. */
    public String getTypeName() {
        return "Vehicle";
    }

    // ---------- getters and setters (encapsulation) ----------
    public String getVehicleNumber() { return vehicleNumber; }
    public void setVehicleNumber(String vehicleNumber) { this.vehicleNumber = vehicleNumber; }

    public String getOwnerName() { return ownerName; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }

    public String getMobileNumber() { return mobileNumber; }
    public void setMobileNumber(String mobileNumber) { this.mobileNumber = mobileNumber; }
}
