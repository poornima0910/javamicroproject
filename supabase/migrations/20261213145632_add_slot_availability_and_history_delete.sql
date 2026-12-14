/*
# Slot availability + history deletion support

1. Modified Tables
- `parking_slots`: new column `is_available` (boolean, default true) — lets an
  admin mark a slot out of service (grey in the UI). Distinct from is_occupied.

2. Security changes
- Add DELETE policy + grant on `parking_tickets` for the "Clear History"
  admin action (single-tenant demo app, anon + authenticated as before).
- Ensure the new column is granted for UPDATE.

3. Notes
- Safe/idempotent: ADD COLUMN IF NOT EXISTS, drop-then-create policy.
- No destructive data operations.
*/

ALTER TABLE parking_slots ADD COLUMN IF NOT EXISTS is_available boolean NOT NULL DEFAULT true;

GRANT SELECT, INSERT, UPDATE, DELETE ON parking_tickets TO anon, authenticated;
GRANT SELECT, UPDATE ON parking_slots TO anon, authenticated;

DROP POLICY IF EXISTS "tickets_delete" ON parking_tickets;
CREATE POLICY "tickets_delete" ON parking_tickets FOR DELETE
TO anon, authenticated USING (true);
