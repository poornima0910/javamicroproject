# Project memory

## Product intent & audience

- SMART PARK: Smart Parking Lot Management System — a college Java Micro Project.
- Six pages: Dashboard, Vehicle Entry, Vehicle Exit, Slot Management, History, Reports, behind an admin login.
- 40 slots: 20 car + 20 bike, plus a grey "unavailable" (out-of-service) state. Fee rule: Car ₹20/hr, Bike ₹10/hr, partial hours rounded up, minimum one-hour charge.
- Audience: college evaluators/viva; code should look beginner-friendly (Vehicle, Car, Bike, ParkingSlot, ParkingTicket, ParkingLot, ParkingService, ParkingHistory classes, ArrayLists, Spring Boot REST APIs) plus a Scanner-based menu-driven console app (`Main.java`).

## Brand personality & voice

- Professional admin-dashboard tone; clean, modern, trustworthy.
- Helper-style UI copy; every button functional, all forms validated.

## Visual design & UX direction

- Blue, white, dark navy theme; clean typography; smooth animations; parking-themed feel.
- Sidebar navigation plus a top bar (page title, date, logged-in admin, logout); responsive mobile + desktop.
- Stat cards with icons; parking slot grid: green = available, red = occupied (shows vehicle number), grey = unavailable; live updating.
- CSS bar charts plus a pie chart (car vs bike revenue split) — no chart libs; occupancy ring on dashboard.
- Printable receipt on exit; ticket popup with copyable ticket ID on entry.
- Admin login: branded sign-in screen guarding the app; session persists across refresh.

## Decisions, constraints & rationale

- Stack: Vite + React (TS), Tailwind, lucide-react icons, `@/` path alias.
- Java server can't run in this environment, so live app uses Supabase (cloud DB) as the working backend; complete beginner-friendly Java Spring Boot REST source (models, ParkingService, ParkingHistory, controllers incl. search/fee/slot-filters/history endpoints, Maven pom, README) shipped in `backend/` for submission, plus the Scanner console app.
- Business rules enforced: duplicate active vehicle entries blocked; double slot allocation prevented at DB level; auto allocation picks lowest-numbered free slot; unavailable slots never auto-allocated; registration rejected when full.
- Entry form includes entry date & time (defaults to now, no future times) for backdated demos.
- Exit flow: search by ticket ID or vehicle number → details, duration, fee → confirmation → printable receipt → slot freed.
- History: ticket ID column, vehicle-type filter, date filter, reset filters, Clear History with confirmation (deletes records, frees all slots).
- Admin auth implemented with demo credentials (admin / admin123, labelled as demonstration); credentials are client-side demo only, no real secret storage.
- Sample data seeded: 4 currently parked vehicles, 5 completed sessions. Build and typecheck verified passing.

## Open questions & assumptions

- Assume fee rates and 40-slot split are fixed; confirm if configurable pricing is wanted.
- Demo-only auth assumed sufficient; no real user management required.
- Java backend is deliverable-only (not wired to the live site); equivalent business logic assumed sufficient for grading.
- MySQL not used in live app (Supabase instead); MySQL integration instructions provided for the Java backend.