# Wander — Color-Coded Filters & Daily Itinerary (Design Spec)

**Date:** 2026-12-24

## Scope
1. **Color-coded top filter pills** matching exact map dot colors (`CATEGORY_META[cat].color`): colored indicator dot when inactive, solid matching fill when active.
2. **New `Itinerary` button next to `Journal`** opening `ItineraryDrawer`:
   - Instant 5–6 stop balanced day near current GPS / map center (`Morning → Late Morning → Lunch → Afternoon → Golden Hour/Sunset Park → Evening`).
   - Strictly excludes any place already saved in `Journal` (treated as visited).
   - Uses real local Milan sunset time calculation (`lib/itinerary.ts`) to schedule a park/garden near sunset, and adapts to the current hour.
   - Draws a clean connected walking route line with numbered stops (`1..N`) on `MapCanvas`.
   - Individual **Google Maps** walking directions link on each stop.
   - **Shuffle** for a fresh alternate route, and **Save** to persist the itinerary in browser `localStorage` (`wander.milan.itinerary.v1`) across mobile sessions. (No Export to Notes button inside Itinerary.)
   - Zero new dependencies; 100% free (no required API calls).