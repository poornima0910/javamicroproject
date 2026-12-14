import java.util.Scanner;

/**
 * Main.java - Menu-driven console application (Scanner + switch).
 *
 * SMART PARKING LOT MANAGEMENT SYSTEM
 * Java Micro Project - Core Java console application.
 *
 * Compile: javac *.java
 * Run:     java Main
 */
public class Main {

    private static final Scanner scanner = new Scanner(System.in);
    private static final ParkingLot parkingLot = new ParkingLot();
    private static final ParkingHistory history = new ParkingHistory();

    public static void main(String[] args) {
        System.out.println("==============================================");
        System.out.println("   SMART PARKING LOT MANAGEMENT SYSTEM");
        System.out.println("==============================================");

        boolean running = true;
        while (running) {                        // repeat until Exit chosen
            printMenu();
            int choice = readInt("Enter your choice (1-8): ");
            System.out.println();
            switch (choice) {                    // switch menu dispatch
                case 1: registerVehicle();      break;
                case 2: vehicleEntry();         break;
                case 3: allocateSlot();         break;
                case 4: viewAvailableSlots();   break;
                case 5: vehicleExit();          break;
                case 6: calculateParkingFee();  break;
                case 7: viewParkingHistory();   break;
                case 8:
                    running = false;
                    System.out.println("Thank you for using Smart Parking Lot Management System. Goodbye!");
                    break;
                default:
                    System.out.println("[ERROR] Invalid choice. Please enter a number from 1 to 8.");
            }
            System.out.println();
        }
        scanner.close();
    }

    private static void printMenu() {
        System.out.println("----------------- MAIN MENU -----------------");
        System.out.println("1. Register Vehicle");
        System.out.println("2. Vehicle Entry");
        System.out.println("3. Allocate Parking Slot");
        System.out.println("4. View Available Parking Slots");
        System.out.println("5. Vehicle Exit");
        System.out.println("6. Calculate Parking Fee");
        System.out.println("7. View Parking History");
        System.out.println("8. Exit");
        System.out.println("----------------------------------------------");
    }

    // ================= 1. REGISTER VEHICLE =================
    private static void registerVehicle() {
        System.out.println("--- Register Vehicle ---");
        String number = readVehicleNumber();
        if (number == null) return;

        if (parkingLot.isVehicleCurrentlyParked(number)) {
            System.out.println("[ERROR] Duplicate registration: vehicle " + number + " is already parked.");
            return;
        }

        String owner = readNonEmpty("Enter owner name: ");
        if (owner == null) return;
        String mobile = readMobile();
        if (mobile == null) return;

        String type = readVehicleType();
        if (type == null) return;

        // Polymorphism: the same Vehicle reference holds a Car or a Bike.
        Vehicle vehicle;
        if (type.equals("car")) {
            vehicle = new Car(number, owner, mobile);
        } else {
            vehicle = new Bike(number, owner, mobile);
        }

        ParkingSlot slot = parkingLot.allocateSlot(type, number);
        if (slot == null) {
            System.out.println("[ERROR] Sorry, all " + type + " slots are full. Registration cancelled.");
            return;
        }

        ParkingTicket ticket = new ParkingTicket(vehicle, slot.getSlotNumber(),
                java.time.LocalDateTime.now());
        history.addRecord(ticket);

        System.out.println("[SUCCESS] " + vehicle.getTypeName() + " registered and parked.");
        System.out.println("          Ticket ID : " + ticket.getTicketId());
        System.out.println("          Slot      : " + ticket.getSlotNumber());
        System.out.println("          Entry Time: " + ticket.getEntryTimeFormatted());
        System.out.println("          Rate      : Rs. " + vehicle.getRatePerHour() + " per hour");
    }

    // ================= 2. VEHICLE ENTRY =================
    private static void vehicleEntry() {
        System.out.println("--- Vehicle Entry ---");
        String number = readVehicleNumber();
        if (number == null) return;

        if (parkingLot.isVehicleCurrentlyParked(number)) {
            System.out.println("[ERROR] Vehicle " + number + " is already inside the parking lot.");
            return;
        }

        String type = readVehicleType();
        if (type == null) return;
        String owner = readNonEmpty("Enter owner name: ");
        if (owner == null) return;

        Vehicle vehicle;
        if (type.equals("car")) {
            vehicle = new Car(number, owner, "-");
        } else {
            vehicle = new Bike(number, owner, "-");
        }

        ParkingSlot slot = parkingLot.allocateSlot(type, number);
        if (slot == null) {
            System.out.println("[ERROR] No free " + type + " slot available right now.");
            return;
        }

        ParkingTicket ticket = new ParkingTicket(vehicle, slot.getSlotNumber(),
                java.time.LocalDateTime.now());
        history.addRecord(ticket);
        System.out.println("[SUCCESS] Entry recorded. Slot " + ticket.getSlotNumber()
                + " allotted, Ticket ID " + ticket.getTicketId() + ".");
    }

    // ================= 3. ALLOCATE PARKING SLOT =================
    private static void allocateSlot() {
        System.out.println("--- Allocate Parking Slot (check only) ---");
        String type = readVehicleType();
        if (type == null) return;

        ParkingSlot free = parkingLot.findFreeSlot(type);
        if (free == null) {
            System.out.println("[ERROR] All " + type + " slots are occupied.");
        } else {
            System.out.println("[INFO] Next free " + type + " slot: " + free.getSlotNumber());
            System.out.println("       (Use menu option 1 or 2 to actually park a vehicle.)");
        }
        System.out.println("[INFO] Free " + type + " slots remaining: "
                + parkingLot.getFreeCount(type) + " of "
                + (type.equals("car") ? ParkingLot.TOTAL_CAR_SLOTS : ParkingLot.TOTAL_BIKE_SLOTS));
    }

    // ================= 4. VIEW AVAILABLE PARKING SLOTS =================
    private static void viewAvailableSlots() {
        System.out.println("--- Parking Slots Status ---");
        System.out.println("Cars (" + parkingLot.getFreeCount("car") + " of "
                + ParkingLot.TOTAL_CAR_SLOTS + " available):");
        for (ParkingSlot s : parkingLot.getCarSlots()) {
            printSlot(s);
        }
        System.out.println("Bikes (" + parkingLot.getFreeCount("bike") + " of "
                + ParkingLot.TOTAL_BIKE_SLOTS + " available):");
        for (ParkingSlot s : parkingLot.getBikeSlots()) {
            printSlot(s);
        }
    }

    private static void printSlot(ParkingSlot s) {
        String status = s.isAvailable() ? "AVAILABLE" : "OCCUPIED by " + s.getParkedVehicleNumber();
        System.out.printf("   [%s] %s%n", s.getSlotNumber(), status);
    }

    // ================= 5. VEHICLE EXIT =================
    private static void vehicleExit() {
        System.out.println("--- Vehicle Exit ---");
        String query = readNonEmpty("Enter ticket ID or vehicle number: ");
        if (query == null) return;

        ParkingTicket ticket = history.findActiveTicket(query);
        if (ticket == null) {
            if (history.findAnyTicket(query) != null) {
                System.out.println("[ERROR] Invalid exit: this vehicle has already exited.");
            } else {
                System.out.println("[ERROR] No parked vehicle found for: " + query);
            }
            return;
        }

        ticket.setExitTime(java.time.LocalDateTime.now());
        parkingLot.releaseSlot(ticket.getSlotNumber());

        double fee = ticket.calculateFee();
        System.out.println("[SUCCESS] Vehicle exit recorded.");
        System.out.println("   Ticket ID : " + ticket.getTicketId());
        System.out.println("   Vehicle   : " + ticket.getVehicle().getVehicleNumber()
                + " (" + ticket.getVehicle().getTypeName() + ")");
        System.out.println("   Owner     : " + ticket.getVehicle().getOwnerName());
        System.out.println("   Slot      : " + ticket.getSlotNumber());
        System.out.println("   Entry     : " + ticket.getEntryTimeFormatted());
        System.out.println("   Exit      : " + ticket.getExitTimeFormatted());
        System.out.println("   Duration  : " + ticket.getHoursBilled() + " hour(s) billed");
        System.out.printf ("   FEE       : Rs. %.2f%n", fee);
        System.out.println("   Slot " + ticket.getSlotNumber() + " is now available again.");
    }

    // ================= 6. CALCULATE PARKING FEE =================
    private static void calculateParkingFee() {
        System.out.println("--- Calculate Parking Fee ---");
        String query = readNonEmpty("Enter ticket ID or vehicle number: ");
        if (query == null) return;

        ParkingTicket ticket = history.findAnyTicket(query);
        if (ticket == null) {
            System.out.println("[ERROR] No parking record found for: " + query);
            return;
        }

        long hours = readInt("Enter hours parked (for estimate): ");
        double rate = ticket.getVehicle().getRatePerHour();   // polymorphic call
        double fee = Math.max(1, hours) * rate;
        System.out.println("[INFO] Vehicle : " + ticket.getVehicle().getVehicleNumber());
        System.out.println("[INFO] Type    : " + ticket.getVehicle().getTypeName()
                + " (Rs. " + rate + "/hour)");
        System.out.println("[INFO] " + hours + " hour(s) x Rs. " + rate
                + " = Rs. " + String.format("%.2f", fee));
        if (ticket.getExitTime() != null) {
            System.out.printf("[INFO] Actual fee charged at exit: Rs. %.2f%n", ticket.calculateFee());
        } else {
            System.out.println("[INFO] Final fee is calculated automatically at vehicle exit.");
        }
    }

    // ================= 7. VIEW PARKING HISTORY =================
    private static void viewParkingHistory() {
        System.out.println("--- Parking History (" + history.getRecords().size() + " records) ---");
        if (history.getRecords().isEmpty()) {
            System.out.println("No parking records yet.");
            return;
        }
        System.out.printf("%-8s %-14s %-6s %-20s %-20s %-8s %-10s%n",
                "Ticket", "Vehicle", "Type", "Entry", "Exit", "Hrs", "Fee(Rs)");
        for (ParkingTicket t : history.getRecords()) {
            System.out.printf("%-8s %-14s %-6s %-20s %-20s %-8s %-10.2f%n",
                    t.getTicketId(),
                    t.getVehicle().getVehicleNumber(),
                    t.getVehicle().getTypeName(),
                    t.getEntryTimeFormatted(),
                    t.getExitTimeFormatted(),
                    t.getExitTime() == null ? "-" : String.valueOf(t.getHoursBilled()),
                    t.getExitTime() == null ? 0.0 : t.calculateFee());
        }
        System.out.printf("Total revenue collected: Rs. %.2f%n", history.getTotalRevenue());
    }

    // ================= validated input helpers =================

    private static int readInt(String prompt) {
        while (true) {
            System.out.print(prompt);
            String line = scanner.nextLine();
            try {
                return Integer.parseInt(line.trim());
            } catch (NumberFormatException e) {
                System.out.println("[ERROR] Please enter a valid whole number.");
            }
        }
    }

    private static String readNonEmpty(String prompt) {
        System.out.print(prompt);
        String value = scanner.nextLine().trim();
        if (value.isEmpty()) {
            System.out.println("[ERROR] This field cannot be empty.");
            return null;
        }
        return value;
    }

    /** Vehicle number: letters/digits/spaces/dashes, 4-15 chars. null = invalid. */
    private static String readVehicleNumber() {
        System.out.print("Enter vehicle number (e.g. MH12 AB 1234): ");
        String value = scanner.nextLine().trim().toUpperCase();
        if (value.isEmpty()) {
            System.out.println("[ERROR] Vehicle number cannot be empty.");
            return null;
        }
        if (!value.matches("[A-Z0-9][A-Z0-9\\s-]{3,15}")) {
            System.out.println("[ERROR] Invalid vehicle number. Use 4-15 letters, digits or dashes.");
            return null;
        }
        return value;
    }

    /** Vehicle type: only "car" or "bike" accepted. null = invalid. */
    private static String readVehicleType() {
        System.out.print("Enter vehicle type (car/bike): ");
        String type = scanner.nextLine().trim().toLowerCase();
        if (type.equals("car") || type.equals("bike")) {
            return type;
        }
        System.out.println("[ERROR] Invalid type. Please enter 'car' or 'bike'.");
        return null;
    }

    /** Mobile number: 10 digits starting 6-9. null = invalid. */
    private static String readMobile() {
        System.out.print("Enter mobile number (10 digits): ");
        String value = scanner.nextLine().trim();
        if (value.matches("[6-9]\\d{9}")) {
            return value;
        }
        System.out.println("[ERROR] Invalid mobile number. Enter 10 digits starting with 6-9.");
        return null;
    }
}
