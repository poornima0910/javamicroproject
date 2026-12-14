/** Car.java - Inherits from Vehicle (inheritance + method overriding). */
public class Car extends Vehicle {

    public static final double RATE_PER_HOUR = 20.0;

    public Car(String vehicleNumber, String ownerName, String mobileNumber) {
        super(vehicleNumber, ownerName, mobileNumber);
    }

    @Override
    public double getRatePerHour() {
        return RATE_PER_HOUR;
    }

    @Override
    public String getTypeName() {
        return "Car";
    }
}
