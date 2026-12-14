/*
# Smart Parking Lot Management System - core schema

1. New Tables
- `parking_slots`: the 40 physical slots (20 car + 20 bike).
  - `slot_number` (text, unique, e.g. C-01, C-02 ... B-01 ... B-20)
  - `slot_type` (text: 'car' or 'bike')
  - `is_occupied` (boolean, default false)
- `parking_tickets`: one row per vehicle parking session.
  - `ticket_id` (text, unique, e.g. TK-20251213-XXXX)
  - `owner_name`, `vehicle_number` (uppercase, unique while active), `vehicle_type` ('car'|'bike')
  - `mobile_number`
  - `slot_number` (references parking_slots)
  - `entry_time`, `exit_time` (exit_time null while vehicle is parked)
  - `fee` (numeric, null until exit)
2. Security
- Enable RLS on both tables.
- Single-tenant demo app (no sign-in): policies allow anon + authenticated CRUD,
  documented as intentionally public demo data.
- Grants: SELECT/INSERT/UPDATE on both tables for anon + authenticated.
  No DELETE grant: history is kept, exits are UPDATEs.

3. Notes
- No destructive operations. Duplicate-active-vehicle and double-slot-allocation
  are enforced by a unique partial index on active tickets.
*/

CREATE TABLE IF NOT EXISTS parking_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_number text UNIQUE NOT NULL,
  slot_type text NOT NULL CHECK (slot_type IN ('car', 'bike')),
  is_occupied boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS parking_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id text UNIQUE NOT NULL,
  owner_name text NOT NULL,
  vehicle_number text NOT NULL,
  vehicle_type text NOT NULL CHECK (vehicle_type IN ('car', 'bike')),
  mobile_number text NOT NULL,
  slot_number text NOT NULL REFERENCES parking_slots(slot_number),
  entry_time timestamptz NOT NULL DEFAULT now(),
  exit_time timestamptz,
  fee numeric(10, 2)
);

CREATE UNIQUE INDEX IF NOT EXISTS parking_slots_slot_number_key
  ON parking_slots (slot_number);

CREATE UNIQUE INDEX IF NOT EXISTS one_active_ticket_per_vehicle
  ON parking_tickets (vehicle_number) WHERE exit_time IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS one_active_ticket_per_slot
  ON parking_tickets (slot_number) WHERE exit_time IS NULL;

ALTER TABLE parking_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE parking_tickets ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON parking_slots TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON parking_tickets TO anon, authenticated;

DROP POLICY IF EXISTS "slots_select" ON parking_slots;
CREATE POLICY "slots_select" ON parking_slots FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "slots_insert" ON parking_slots;
CREATE POLICY "slots_insert" ON parking_slots FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "slots_update" ON parking_slots;
CREATE POLICY "slots_update" ON parking_slots FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "tickets_select" ON parking_tickets;
CREATE POLICY "tickets_select" ON parking_tickets FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "tickets_insert" ON parking_tickets;
CREATE POLICY "tickets_insert" ON parking_tickets FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "tickets_update" ON parking_tickets;
CREATE POLICY "tickets_update" ON parking_tickets FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
