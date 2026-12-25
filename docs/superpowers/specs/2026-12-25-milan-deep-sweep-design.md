# Milan Deep Neighborhood Sweep — Design Spec

**Date:** 2026-12-25
**Goal:** Expand Wander's curated Milan dataset from **82** to **~185–200** verified places inside the A50 / A51 / A4 ring, capturing modern architecture, 20th-century churches (starting with *Chiesa di San Nicolao della Flue*), indie museums, street art districts, outer parks, quirky cultural hubs, historic monuments, and top-rated non-chain food/coffee spots (4.3–4.4+★ online consensus).

## Decisions Locked
- **Scope:** Deep neighborhood sweep across every Milan district inside A50 / A51 / A4 (`45.38..45.54`, `9.05..9.30`).
- **Quality bar:** Cultural & architectural gems + top-rated modern food, specialty coffee roasters, craft bakeries, bistros, and aperitivo institutions (strictly no chains or malls).
- **Categories:** Reuse the 6 existing categories (`history`, `art`, `museums`, `parks`, `hidden`, `food`). Modernist churches and notable contemporary buildings go under `art`.
- **Card UI:** Remains minimal — no numeric ratings or badges shown on cards.
- **Cost & accuracy:** Zero paid APIs at runtime. Static module `data/milanExpanded.ts` imported into `CURATED_MILAN_PLACES` in `data/milan.ts`; every coordinate verified against Nominatim / OpenStreetMap footprints and deduped against existing entries.

## Architecture
- `data/milanExpanded.ts` exports `MILAN_EXPANDED_PLACES: Place[]`.
- `data/milan.ts` merges `[...CORE_CURATED_PLACES, ...MILAN_EXPANDED_PLACES]` via `dedupePlaces` (preserving existing IDs/coordinates).
- Existing Map, Filter pills, Search, Itinerary generator, and `/api/story` Gemini enrichment pick up all new places automatically with zero UI changes.

## Verification
- Every entry verified against `isInMilan(lat, lng)` and Nominatim coordinates.
- Zero duplicate IDs or normalized place names against the existing 82 places.
- `npm test` and `npm run build` pass cleanly.