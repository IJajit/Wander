import test from "node:test";
import assert from "node:assert/strict";
import { generateItinerary, getMilanSunset } from "../lib/itinerary.ts";

test("getMilanSunset returns realistic winter and summer Milan sunset hours", () => {
  const dec = getMilanSunset(new Date("2026-12-24T12:00:00Z"));
  assert.ok(dec.hour >= 16 && dec.hour <= 17, `Expected ~16:45 in Dec, got ${dec.label}`);

  const jun = getMilanSunset(new Date("2026-06-21T12:00:00Z"));
  assert.ok(jun.hour >= 20 && jun.hour <= 22, `Expected ~21:15 in Jun, got ${jun.label}`);
});

test("generateItinerary excludes Journal places and schedules unique stops", () => {
  const sample = [
    { id: "h1", name: "Duomo", category: "history", neighborhood: "Centro", lat: 45.4642, lng: 9.19, shortBrief: "", history: "", culturalNote: "", source: "curated" },
    { id: "m1", name: "Brera", category: "museums", neighborhood: "Brera", lat: 45.4719, lng: 9.1879, shortBrief: "", history: "", culturalNote: "", source: "curated" },
    { id: "f1", name: "Luini", category: "food", neighborhood: "Centro", lat: 45.4666, lng: 9.1912, shortBrief: "", history: "", culturalNote: "", source: "curated" },
    { id: "f2", name: "Marchesi", category: "food", neighborhood: "5 Vie", lat: 45.4651, lng: 9.1803, shortBrief: "", history: "", culturalNote: "", source: "curated" },
    { id: "p1", name: "Parco Sempione", category: "parks", neighborhood: "Centro", lat: 45.4722, lng: 9.1726, shortBrief: "", history: "", culturalNote: "", source: "curated" },
    { id: "hi1", name: "Piazza Mercanti", category: "hidden", neighborhood: "Centro", lat: 45.4648, lng: 9.1873, shortBrief: "", history: "", culturalNote: "", source: "curated" },
  ];

  const excluded = new Set(["h1"]);
  const it = generateItinerary(sample, excluded, { lat: 45.4642, lng: 9.19 }, 0, new Date("2026-12-24T08:00:00Z"));
  assert.ok(it.stops.length >= 4);
  assert.ok(!it.stops.some((s) => s.place.id === "h1"), "Excluded journal stop must not appear");
  assert.equal(new Set(it.stops.map((s) => s.place.id)).size, it.stops.length, "All stops must be unique");
});