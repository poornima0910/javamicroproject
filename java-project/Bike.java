/** Bike.java - Inherits from Vehicle (inheritance + method overriding). */
public class Bike extends Vehicle {

    public static final double RATE_PER_HOUR = 10.0;

    public Bike(String vehicleNumber, String ownerName, String mobileNumber) {
        super(vehicleNumber, ownerName, mobileNumber);
    }

    @Override
    public double getRatePerHour() {
        return RATE_PER_HOUR;
    }

    @Override
    public String getTypeName() {
        return "Bike";
    }
}
