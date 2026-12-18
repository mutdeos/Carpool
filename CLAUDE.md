# carpool.rw

Ride-sharing board for Rwanda. Car owners driving between **Kigali and any of the
other 27 districts** (either direction) post a ride: date, time, price per seat,
seats free, car, notes. Passengers pick a direction + district (+ date), see the
rides, and **call / WhatsApp the driver directly** to secure a seat. When the car
is full the driver sets seats to 0 or removes the ride. One account can be
passenger, car owner, or both. Positioning: networking, friendships, easy & fast
rides, a *safe* community — an alternative to crowded bus parks.

## Current state
- `frontend/` — Vite + React 19 + TypeScript, no router, no UI libs.
- **No backend yet.** `src/lib/store.ts` is a localStorage demo store (seeded
  demo rides, mock sign-in with name + phone + role). Components only use its
  hooks/actions, so swap that module for API calls when the backend lands.
- Contacts are shown only to signed-in users (safety requirement).
- Rides >30 min past departure are hidden automatically.

## Design (keep consistent)
- **Intro**: 720vh scroll section, sticky canvas starfield "dive" (warp streaks
  with scroll velocity). Big italic serif words pop in letter-by-letter:
  Networking, Friendships, Easy rides, Fast, Safe → finale "Tugende." Has a
  Skip button and respects prefers-reduced-motion.
- **Rest of site** is modelled on lialive.ai: near-black `#060608`, violet →
  magenta gradient (`#8736f7 → #c832ff → #f13de8`), glowing orb with thin
  concentric rings, Cormorant Garamond display (italic gradient emphasis),
  Geist sans for UI, Geist Mono for eyebrows/labels, ticker bands, cards with
  `linear-gradient(155deg,#17102f,#0e0922,#130c29)` and 1px low-alpha borders.
- All tokens live at the top of `src/index.css`.

## Commands (run in frontend/)
`npm run dev` · `npm run build` · `npm run lint`
