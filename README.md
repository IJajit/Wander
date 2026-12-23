# Wander — Milan Cultural Travel Guide

A calm, map-first cultural travel guide web app built for Chrome (mobile & desktop). Starts in **Milan** with curated neighborhoods, authentic history, local food culture, and hidden corners — paired with live open-data discovery (**OpenStreetMap**, **Wikipedia**, **Photon**), optional **Gemini** storytelling, and one-click **Export to Notes**.

## Features

- **Curated Milan Map:** 6 neighborhoods and 25+ original editorial stops across History, Local Food, Art & Design, Aperitivo, and Hidden Corners.
- **Wander Here:** One-tap live scan of your current GPS location or map center via OpenStreetMap Overpass + Wikipedia GeoSearch, synthesized with Gemini (with automatic open-data fallback).
- **Search Anywhere:** Instant curated filtering plus live Photon (OpenStreetMap) geocoding.
- **Ask the Guide:** Follow-up Q&A on any place grounded in verified open data.
- **Field Journal & Export to Notes:** Save places, write personal notes, order your itinerary in browser `localStorage`, and export clean Markdown via **Copy**, **.md Download**, or the native **Share** sheet (Apple Notes, Notion, Google Keep, Obsidian).

## Local Setup

```bash
npm install
cp .env.example .env.local
# Optional: add your GEMINI_API_KEY in .env.local
npm run dev
```

Open `http://localhost:3000` in Chrome.

## Deploying to Vercel

1. Push this repository to GitHub (`.env.local` and `Milan/*.epub` are already gitignored).
2. Import the repo into Vercel.
3. Optional: add `GEMINI_API_KEY` under **Project Settings → Environment Variables**.
4. Deploy — all open-data routes work even without an API key.

## Tests

```bash
npm test
```