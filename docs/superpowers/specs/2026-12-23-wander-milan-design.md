# Wander — Milan Cultural Travel Guide (v1 Design Spec)

**Date:** 2026-12-23
**Status:** Approved for planning

## 1. Overview

**Wander** is a public, map-first cultural travel guide web application built for Chrome (responsive for mobile walking use and desktop planning) and deployed via GitHub → Vercel. It launches with **Milan** as its first city.

Unlike rating-heavy platforms (e.g., TripAdvisor), Wander focuses on editorial storytelling, local culture, authentic history, neighborhoods, food culture, and serendipitous discovery. The Lonely Planet Pocket Milan EPUBs in `Milan/` serve strictly as *structural and editorial reference*; all shipped copy is original or sourced from open data (OpenStreetMap, Wikipedia, Wikidata) and synthesized dynamically via Gemini.

## 2. Core User Flows

1. **Explore (default view)**
   - Opens immediately to a full-viewport **MapLibre GL JS** map centered on the user's live GPS location.
   - If GPS permission is denied or the user is outside Milan, the map defaults gracefully to Milan's Centro Storico (`45.4642, 9.1900`) with a subtle **Previewing Milan** pill.
   - Ships with an instant, curated Milan cultural layer covering 6 neighborhoods (`Centro Storico`, `Brera`, `Navigli`, `Porta Venezia`, `Isola`, `5 Vie / Sant'Ambrogio`) and ~25–30 original stops across five categories: History & Architecture, Local Food & Bakeries, Art & Design, Aperitivo Culture, and Hidden Corners.
2. **Wander (signature discovery action)**
   - One tap scans the current GPS location or visible map center (~600 m radius) via OpenStreetMap Overpass API + Wikipedia GeoSearch.
   - Calls `POST /api/wander` to synthesize 3–5 unexpected cultural discoveries, backstories, and walking-distance tips with Gemini (`gemini-2.5-flash`).
   - Falls back seamlessly to structured Wikipedia/OSM discoveries if `GEMINI_API_KEY` is missing or rate-limited.
3. **Inspect & Ask the Guide**
   - Tapping any curated pin, Wander discovery, or arbitrary map coordinate opens a `PlaceDrawer` (bottom sheet on mobile, side panel on desktop).
   - Displays the editorial brief, authentic historical context, cultural/local tip, address/hours (when tagged in OSM), personal note input, Save toggle, and an **Ask the Guide** follow-up prompt backed by `POST /api/guide`.
4. **Search**
   - Top floating `SearchBar` combines instant filtering of curated Milan stops with live geocoding via Photon (OpenStreetMap) so users can jump to any piazza, street, restaurant, or neighborhood.
5. **Journal & Export to Notes**
   - No login required in v1. Saved places, personal notes, and a simple ordered itinerary persist in browser `localStorage`.
   - One-click **Export to Notes** generates clean Markdown supporting Copy to Clipboard, `.md` file download, and the native Web Share API (for Apple Notes, Notion, Google Keep, Obsidian, etc.).

## 3. Architecture & File Layout

Single **Next.js (App Router)** + TypeScript + Tailwind CSS + MapLibre GL JS project:

```text
app/
  layout.tsx            # Serif + sans typography, editorial theme metadata
  page.tsx              # Main map-first shell wiring drawers and state
  globals.css           # Editorial paper-and-ink tokens + MapLibre styles
  api/
    nearby/route.ts     # GET /api/nearby?lat=&lng=&radius=&category= (OSM + Wikipedia GeoSearch, cached)
    place/route.ts      # GET /api/place?title=&lat=&lng= (Wikipedia REST + Wikidata summary)
    wander/route.ts     # POST /api/wander (Gemini synthesis + open-data fallback)
    guide/route.ts      # POST /api/guide (follow-up Q&A grounded in open data + fallback)
components/
  MapCanvas.tsx         # MapLibre GL map, GPS dot, category pins, click-to-inspect
  SearchBar.tsx         # Curated + Photon OSM geocoding search
  PlaceDrawer.tsx       # Story drawer, history, local tip, notes, Ask the Guide
  WanderPanel.tsx       # Results card for live Wander discoveries
  JournalDrawer.tsx     # Saved places, notes, itinerary, Export to Notes
data/
  milan.ts              # Curated original Milan neighborhoods and cultural stops
lib/
  geo.ts                # Haversine distance, Milan bounds check, coordinate validation
  storage.ts            # Typed localStorage CRUD for saved places, notes, itinerary
  export.ts             # Markdown formatter for Export to Notes
  openData.ts           # Overpass (with mirror fallback), Wikipedia, Wikidata, Photon helpers
  gemini.ts             # Server-only Gemini wrapper with safe fallback
tests/
  geo.test.mjs          # Unit check for distance/bounds/validation helpers
  export.test.mjs       # Unit check for Markdown export formatting
```

## 4. Visual Direction

- Warm paper-and-ink editorial palette: alabaster surface (`#FAF7F2`), crisp elevated white cards (`#FFFFFF`), deep espresso/charcoal ink (`#1F1C18`), muted stone secondary text (`#6B645B`), terracotta accent (`#B85032`), subtle sage/olive and ochre secondary category accents.
- Free editorial map tiles via **CARTO Positron / Voyager** (no Mapbox key or credit card required).
- Display serif typography for place/neighborhood titles; clean sans-serif for body copy, distances, and controls.
- Full-bleed map canvas with minimal floating controls and generous whitespace inside drawers.

## 5. Data Grounding, Caching & Security

- **API keys:** `GEMINI_API_KEY` is read strictly server-side inside `lib/gemini.ts`. It is stored only in `.env.local` (gitignored) locally and in Vercel Project Environment Variables for production.
- **Git hygiene:** `.gitignore` MUST exclude `.env*`, `node_modules/`, `.next/`, and `Milan/*.epub` so neither secrets nor copyrighted reference EPUBs are ever pushed to GitHub.
- **Caching:** `/api/nearby` and `/api/place` set `Cache-Control: s-maxage=3600, stale-while-revalidate=86400` to keep public usage fast and polite to free open-data APIs.
- **Validation & resilience:** All API routes validate `lat`/`lng` bounds and query/prompt lengths, enforce `AbortController` timeouts on upstream requests, and include a fallback Overpass mirror.
- **AI grounding & fallback:** Both `/api/wander` and `/api/guide` pass verified open-data context to Gemini. If the key is absent, invalid, or hits free-tier rate limits, both routes return helpful deterministic responses built directly from Wikipedia/OSM data rather than failing.

## 6. Verification Plan

1. Unit checks: `node --test tests/geo.test.mjs tests/export.test.mjs`.
2. Production build: `npm run build` (must succeed with zero TypeScript or bundling errors).
3. Manual Chrome verification (desktop + mobile viewport): initial Milan map load, clicking a curated pin, running **Wander**, searching a Milan location, saving a place + writing a note, and triggering **Export to Notes**.
4. Verify no secrets or EPUB files are tracked before GitHub push and Vercel deployment.
