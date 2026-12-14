/*
# Seed parking slots and demonstration data

1. Changes
- Inserts 40 parking slots (C-01..C-20 cars, B-01..B-20 bikes) if missing.
- Inserts sample currently-parked vehicles (varied entry times today/yesterday)
  and completed history rows so Dashboard, Exit, History and Reports all have
  data immediately.

2. Safety
- Idempotent: inserts are guarded with WHERE NOT EXISTS, so re-running is safe.
- Sample ticket ids are fixed strings (stable references), not generated ids.
*/

INSERT INTO parking_slots (slot_number, slot_type, is_occupied)
SELECT s.slot_number, s.slot_type, false
FROM (VALUES
  ('C-01','car'),('C-02','car'),('C-03','car'),('C-04','car'),('C-05','car'),
  ('C-06','car'),('C-07','car'),('C-08','car'),('C-09','car'),('C-10','car'),
  ('C-11','car'),('C-12','car'),('C-13','car'),('C-14','car'),('C-15','car'),
  ('C-16','car'),('C-17','car'),('C-18','car'),('C-19','car'),('C-20','car'),
  ('B-01','bike'),('B-02','bike'),('B-03','bike'),('B-04','bike'),('B-05','bike'),
  ('B-06','bike'),('B-07','bike'),('B-08','bike'),('B-09','bike'),('B-10','bike'),
  ('B-11','bike'),('B-12','bike'),('B-13','bike'),('B-14','bike'),('B-15','bike'),
  ('B-16','bike'),('B-17','bike'),('B-18','bike'),('B-19','bike'),('B-20','bike')
) AS s(slot_number, slot_type)
WHERE NOT EXISTS (SELECT 1 FROM parking_slots);

UPDATE parking_slots SET is_occupied = false
WHERE is_occupied = true
  AND slot_number NOT IN (SELECT slot_number FROM parking_tickets WHERE exit_time IS NULL);

INSERT INTO parking_tickets
  (ticket_id, owner_name, vehicle_number, vehicle_type, mobile_number, slot_number, entry_time)
SELECT v.ticket_id, v.owner_name, v.vehicle_number, v.vehicle_type, v.mobile_number, v.slot_number,
       now() - (v.hours_ago || ' hours')::interval
FROM (VALUES
  ('TK-DEMO-A1', 'Rahul Sharma', 'MH12 AB 1234', 'car',  '9876543210', 'C-03', 2.5),
  ('TK-DEMO-B2', 'Priya Patel',  'DL8CAR 4567',   'car',  '9123456780', 'C-07', 5.0),
  ('TK-DEMO-C3', 'Amit Verma',   'KA05 MJ 8080',  'bike', '9988776655', 'B-02', 1.0),
  ('TK-DEMO-D4', 'Sneha Gupta',  'MH14 XY 9090',  'bike', '9812345678', 'B-09', 7.5)
) AS v(ticket_id, owner_name, vehicle_number, vehicle_type, mobile_number, slot_number, hours_ago)
WHERE NOT EXISTS (SELECT 1 FROM parking_tickets WHERE ticket_id = v.ticket_id);

UPDATE parking_slots SET is_occupied = true
WHERE slot_number IN (SELECT slot_number FROM parking_tickets WHERE exit_time IS NULL);

INSERT INTO parking_tickets
  (ticket_id, owner_name, vehicle_number, vehicle_type, mobile_number, slot_number, entry_time, exit_time, fee)
SELECT v.ticket_id, v.owner_name, v.vehicle_number, v.vehicle_type, v.mobile_number, v.slot_number,
       now() - (v.hours_ago + 2.0) * interval '1 hour',
       now() - v.hours_ago * interval '1 hour',
       v.fee
FROM (VALUES
  ('TK-DEMO-H01', 'Vikram Singh',  'GJ01 CX 2222', 'car',  '9765432101', 'C-01', 6.0, 60.00),
  ('TK-DEMO-H02', 'Neha Joshi',    'MH12 QP 3456', 'car',  '9871234567', 'C-02', 3.5, 40.00),
  ('TK-DEMO-H03', 'Rohan Mehta',   'KA03 HB 1111', 'bike', '9090909090', 'B-01', 2.0, 20.00),
  ('TK-DEMO-H04', 'Anjali Nair',   'TN09 KL 7777', 'bike', '9876501234', 'B-03', 1.5, 15.00),
  ('TK-DEMO-H05', 'Karan Malhotra','DL3C AR 5555', 'car',  '9123456000', 'C-04', 9.0, 90.00)
) AS v(ticket_id, owner_name, vehicle_number, vehicle_type, mobile_number, slot_number, hours_ago, fee)
WHERE NOT EXISTS (SELECT 1 FROM parking_tickets WHERE ticket_id = v.ticket_id);
