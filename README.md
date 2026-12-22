# TurfBook BD — Client

Frontend for **TurfBook BD**, a turf/court booking platform for Dhaka. Players find turfs by area, sport and price, book an hourly slot, and pay online. Turf owners list their turfs and approve booking requests. An admin manages users, bookings and payments.

- **Live client:** `https://YOUR-CLIENT.vercel.app` *(replace after deployment)*
- **Live API:** `https://YOUR-SERVER.vercel.app` *(replace after deployment)*
- **Server repo:** `https://github.com/tanvir216/turfbook-server` *(replace with your repo link)*

## Roles

| Role | Dashboard |
| --- | --- |
| **Player** | Overview stats, My Bookings (history with payment status, pay/cancel/delete) |
| **Owner** | Overview stats, My Turfs (add/edit/delete), Booking Requests (approve/decline/complete) |
| **Admin** | Overview stats, All Users (change role, block/unblock), All Bookings, Payments, All Turfs |

## Features

- Home page with hero, area shortcuts, how-it-works and top-rated turfs from the API
- Turf listing with server-side search, filter (area, sport, price), sort and pagination
- Turf details with date + hourly slot picker — already-booked slots are disabled
- Email/password login & registration with player/owner role choice, plus Google login
- Private routes redirect to login and back to the intended page after login (`?next=`)
- Stripe Checkout (sandbox) payment flow with server-side verification on the success page
- Role-based dashboards with stat cards and a bookings-by-status bar chart
- Responsive design (mobile, tablet, desktop) with loading, empty and error states on every page
- Toast feedback and confirmation before delete/cancel actions

## Tech stack

Next.js (App Router), React, Tailwind CSS. Plain `fetch` with `credentials: "include"` through a small API helper — no NextAuth/Better Auth, because the brief requires a server-issued JWT.

## Where the token is stored, and why

The JWT lives in an **httpOnly cookie** set by the server. The client never reads or stores the token in JavaScript, so page scripts (including any injected XSS payload) cannot steal it — unlike `localStorage`. On page load the client asks the server `GET /api/auth/me` to learn who is logged in, and every API call sends the cookie via `credentials: "include"`. Private pages show a loading state while that check runs, so reloading a dashboard page never breaks or flashes the login page.

## Design decision: slot picker with disabled booked hours

On the turf details page, choosing a date calls `GET /api/turfs/:id/availability`, and hours that are already booked are rendered disabled with a strikethrough. This gives instant feedback, but it is only a UX helper — the real protection is the server's overlap check, which rejects a double booking with `409` even if someone bypasses the UI. Frontend checks are for experience; backend checks are for security.

## Test logins (after running the server seed)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@turfbook.test` | `Admin@123` |
| Owner | `owner@turfbook.test` | `Owner@123` |
| Player | `player@turfbook.test` | `Player@123` |

## Environment variables

Copy `.env.example` to `.env.local` and fill in your own values. Never commit `.env.local`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend API base URL (local: `http://localhost:5000`, production: your server URL) |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth Web client ID (same value as the server's `GOOGLE_CLIENT_ID`); leave empty to hide the Google button |

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in your values
npm run dev                  # http://localhost:3000
```

The server must be running (and seeded) for data to load — see the server repo README.
