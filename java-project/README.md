# SMART PARKING LOT MANAGEMENT SYSTEM

A Core Java console application (Java Micro Project). No web technologies,
no external frameworks, no database — only Core Java with Scanner, ArrayList,
loops, conditions, switch and OOP concepts.

## 1. Project Title

Smart Parking Lot Management System

## 2. Problem Statement

Manual parking records are slow and error-prone. This application automates
vehicle registration, parking slot allocation, entry/exit timing, fee
calculation and history keeping for a parking lot with 20 car and 20 bike
slots.

## 3. Objectives

- Register cars and bikes and prevent duplicate active registrations.
- Automatically allocate the lowest-numbered free slot of the correct type.
- Prevent allocation when no suitable slot is available.
- Record entry and exit times and calculate fees correctly
  (Car Rs.20/hour, Bike Rs.10/hour, partial hours round up, minimum 1 hour).
- Maintain complete parking history with revenue totals.
- Validate every user input and handle all edge cases gracefully.

## 4. Software and Hardware Requirements

- Software: JDK 8 or higher (tested on OpenJDK 17), any OS terminal
  (Windows Command Prompt / Linux terminal / macOS Terminal).
- Hardware: any computer that runs the JDK (minimum 2 GB RAM).

## 5. Concepts of Java Used

- Classes and objects; constructors; methods
- Encapsulation (private fields with getters/setters)
- Inheritance (Car and Bike extend Vehicle)
- Polymorphism / method overriding (getRatePerHour(), getTypeName())
- ArrayList collections
- Control statements: if-else, for/while loops, switch
- Exception handling (NumberFormatException) and input validation
- Scanner class for user input
- Java time API (LocalDateTime, Duration) for entry/exit timing

## 6. Algorithm

1. START. Create ParkingLot (20 car slots C-01..C-20, 20 bike slots B-01..B-20)
   and an empty ParkingHistory.
2. REPEAT until user chooses Exit:
   - Show menu, read choice (validated integer).
   - SWITCH on choice:
     1. Register Vehicle: read and validate vehicle number, owner, mobile,
        type. Reject if the vehicle is already parked. Allocate the first free
        slot of that type; if none, print an error. Create Car/Bike object
        (polymorphism), create ticket, store in history, print details.
     2. Vehicle Entry: same allocation flow with a shorter form.
     3. Allocate Parking Slot: show the next free slot and remaining count.
     4. View Available Parking Slots: print every slot with its status and
        the parked vehicle number when occupied, plus car/bike free counts.
     5. Vehicle Exit: find the ACTIVE ticket by ticket ID or vehicle number.
        Reject unknown or already-exited vehicles. Set exit time, release the
        slot, compute billed hours (round up, minimum 1) and fee, print receipt.
     6. Calculate Parking Fee: look up any record, read hours, show
        hours x rate (polymorphic rate) and the actual fee if exited.
     7. View Parking History: print all records in a table with revenue total.
     8. Exit: stop the loop.
3. STOP.

## 7. Class Diagram (text form)

```
            Vehicle  (abstract concept: vehicle number, owner, mobile)
           /      \
       Car          Bike            (inheritance, method overriding)
        \            /
         \          /
        ParkingTicket  (vehicle + slot + entry/exit + fee)
              |
        ParkingHistory (ArrayList of tickets, search, revenue)
              |
        ParkingLot (20 car + 20 bike ParkingSlot objects,
                    allocation, release, duplicate check)
              |
        ParkingSlot (slot number, type, occupied flag)
              |
            Main (menu, Scanner input, switch dispatch)
```

## 8. Explanation of Each Java Class

- **Vehicle.java** - Parent class. Private fields (vehicleNumber, ownerName,
  mobileNumber) with getters/setters (encapsulation). Defines
  getRatePerHour() and getTypeName(), overridden by subclasses.
- **Car.java** - Extends Vehicle. Rate Rs.20/hour. Reports its type as "Car".
- **Bike.java** - Extends Vehicle. Rate Rs.10/hour. Reports its type as "Bike".
- **ParkingSlot.java** - One slot: number, type, occupied flag and the vehicle
  currently parked. occupy()/vacate() keep the state consistent.
- **ParkingTicket.java** - One session: auto ticket ID (TK-1001, TK-1002, ...),
  vehicle, slot, entry time, exit time. getHoursBilled() rounds partial hours
  up with a minimum of one hour; calculateFee() uses the vehicle's own rate.
- **ParkingLot.java** - Owns the two ArrayLists of slots. Finds the first free
  slot of a type, allocates and releases slots, counts free slots and checks
  for duplicate active vehicles.
- **ParkingHistory.java** - ArrayList of all tickets. Finds active/any ticket
  by ticket ID or vehicle number and computes total revenue.
- **Main.java** - The menu program. Scanner input with validation helpers,
  switch dispatch, all success/error messages.

## 9. Compilation and Execution

```bash
cd java-project
javac *.java
java Main
```

## 10. Sample Input / Output

```
==============================================
   SMART PARKING LOT MANAGEMENT SYSTEM
==============================================
----------------- MAIN MENU -----------------
1. Register Vehicle
2. Vehicle Entry
3. Allocate Parking Slot
4. View Available Parking Slots
5. Vehicle Exit
6. Calculate Parking Fee
7. View Parking History
8. Exit
----------------------------------------------
Enter your choice (1-8): 1

--- Register Vehicle ---
Enter vehicle number (e.g. MH12 AB 1234): MH12 AB 1234
Enter owner name: Rahul Sharma
Enter mobile number (10 digits): 9876543210
Enter vehicle type (car/bike): car
[SUCCESS] Car registered and parked.
          Ticket ID : TK-1001
          Slot      : C-01
          Entry Time: 14-12-2026 03:11 PM
          Rate      : Rs. 20.0 per hour
```

Exiting later (minimum one-hour charge, Bike Rs.10/hour):

```
--- Vehicle Exit ---
Enter ticket ID or vehicle number: TK-1001
[SUCCESS] Vehicle exit recorded.
   Ticket ID : TK-1001
   Vehicle   : KA05 MJ 8080 (Bike)
   Slot      : B-01
   Duration  : 1 hour(s) billed
   FEE       : Rs. 10.00
   Slot B-01 is now available again.
```

## 11. Test Cases and Results

| # | Scenario | Steps | Expected result | Actual result |
|---|----------|-------|-----------------|---------------|
| 1 | Register a car | Menu 1, valid data, car | Slot C-01 allotted, ticket issued | PASS |
| 2 | Register a bike | Menu 1, valid data, bike | Slot B-01 allotted, ticket issued | PASS |
| 3 | Duplicate active registration | Register same vehicle number again while parked | Rejected with duplicate error | PASS |
| 4 | Invalid vehicle number | Enter "XYZ" as number | Rejected (too short / bad format) | PASS |
| 5 | Invalid mobile number | Enter "12345" | Rejected (must be 10 digits starting 6-9) | PASS |
| 6 | Invalid menu choice | Enter 9 or "abc" | "Invalid choice" / re-prompt, program continues | PASS |
| 7 | Automatic slot allocation | Park 2 different cars | C-01 then C-02 allotted | PASS |
| 8 | View slots | Menu 4 after parking | Occupied slots show vehicle number; free counts correct | PASS |
| 9 | Vehicle exit | Menu 5 with ticket ID | Duration, fee, success message; slot freed | PASS |
| 10 | Duplicate/invalid exit | Exit same ticket again; exit unknown vehicle | "already exited" / "No parked vehicle found" errors | PASS |
| 11 | Fee calculation | Menu 6, bike, 3 hours | 3 x Rs.10 = Rs.30 shown | PASS |
| 12 | Fee rounding | Park < 1 hour and exit | Minimum 1 hour charged | PASS |
| 13 | Full parking | Fill all 20 car slots, register 21st car | "all car slots are full", registration cancelled | PASS |
| 14 | Parking history | Menu 7 after sessions | Table of all records with fee and revenue total | PASS |

## 12. Conclusion

The Smart Parking Lot Management System automates the complete parking
workflow using only Core Java. It demonstrates all required OOP concepts,
uses Scanner for input, ArrayList for storage and switch/loops/conditions for
control flow. All 7 required functionalities work, every input is validated
and all listed test cases pass.
