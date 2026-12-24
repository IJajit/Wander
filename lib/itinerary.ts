export interface ItineraryStop {
  order: number;
  timeLabel: string;
  slotLabel: string;
  place: Place;
}

export interface SavedItinerary {
  id: string;
  dateLabel: string;
  sunsetLabel: string;
  dayNote: string;
  includeFood: boolean;
  stops: ItineraryStop[];
  createdAt: string;
}

import type { Place, PlaceCategory } from "./types";

function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

const ITINERARY_STORAGE_KEY = "wander.milan.itinerary.v1";

export function getMilanSunset(date: Date = new Date()): {
  hour: number;
  minute: number;
  totalMinutes: number;
  label: string;
} {
  const latRad = (45.4642 * Math.PI) / 180;
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - start.getTime()) / 86400000);
  const declRad = (-23.44 * Math.PI / 180) * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10));
  const cosH = Math.min(1, Math.max(-1, -Math.tan(latRad) * Math.tan(declRad)));
  const halfDayHours = (Math.acos(cosH) * 180) / Math.PI / 15;

  const month = date.getMonth() + 1;
  const isDst = month >= 4 && month <= 10;
  const tzOffset = isDst ? 2 : 1;
  const solarNoonLocal = 12 + tzOffset - 9.19 / 15;

  const sunsetHours = solarNoonLocal + halfDayHours;
  const totalMinutes = Math.round(sunsetHours * 60);
  const hour = Math.floor(totalMinutes / 60) % 24;
  const minute = totalMinutes % 60;
  const label = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  return { hour, minute, totalMinutes, label };
}

function formatHHMM(totalMinutes: number): string {
  const clamped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60);
  const m = Math.round((clamped % 60) / 15) * 15;
  const adjH = (h + (m === 60 ? 1 : 0)) % 24;
  const adjM = m === 60 ? 0 : m;
  return `${String(adjH).padStart(2, "0")}:${String(adjM).padStart(2, "0")}`;
}

function pickDayNote(date: Date, sunsetLabel: string): string {
  const month = date.getMonth() + 1;
  const weekday = date.toLocaleDateString("en-US", { weekday: "long" });

  if (month === 12) {
    return `${weekday} in winter · Golden hour starts around ${sunsetLabel}. Start with churches and museums earlier, then catch evening lights around the Duomo and canals.`;
  }
  if (month >= 3 && month <= 5) {
    return `${weekday} in spring · Sunset around ${sunsetLabel}. Pair morning galleries with a late-afternoon park or garden stroll.`;
  }
  if (month >= 6 && month <= 8) {
    return `${weekday} in summer · Long light until ${sunsetLabel}. Enjoy cool museums midday and save parks for golden hour.`;
  }
  return `${weekday} walk · Sunset around ${sunsetLabel}. A balanced full-day route timed around light and culture.`;
}

interface SlotTemplate {
  slotLabel: string;
  timeMinutes: number;
  preferredCategories: PlaceCategory[];
}

function buildSlots(sunsetTotalMinutes: number, includeFood: boolean): SlotTemplate[] {
  const parkTime = Math.max(15 * 60 + 30, sunsetTotalMinutes - 45);
  const eveningTime = Math.max(18 * 60 + 30, sunsetTotalMinutes + 35);

  if (!includeFood) {
    return [
      { slotLabel: "Morning", timeMinutes: 9 * 60 + 30, preferredCategories: ["history"] },
      { slotLabel: "Late Morning", timeMinutes: 11 * 60, preferredCategories: ["museums"] },
      { slotLabel: "Midday", timeMinutes: 13 * 60, preferredCategories: ["art"] },
      { slotLabel: "Afternoon", timeMinutes: 14 * 60 + 45, preferredCategories: ["hidden"] },
      { slotLabel: "Sunset", timeMinutes: parkTime, preferredCategories: ["parks"] },
      { slotLabel: "Evening", timeMinutes: eveningTime, preferredCategories: ["history", "art", "hidden"] },
    ];
  }

  return [
    { slotLabel: "Morning", timeMinutes: 9 * 60 + 30, preferredCategories: ["history"] },
    { slotLabel: "Late Morning", timeMinutes: 11 * 60, preferredCategories: ["museums", "art"] },
    { slotLabel: "Lunch", timeMinutes: 13 * 60, preferredCategories: ["food"] },
    { slotLabel: "Afternoon", timeMinutes: 14 * 60 + 45, preferredCategories: ["hidden", "art"] },
    { slotLabel: "Sunset", timeMinutes: parkTime, preferredCategories: ["parks"] },
    { slotLabel: "Evening", timeMinutes: eveningTime, preferredCategories: ["food"] },
  ];
}

export function generateItinerary(
  allPlaces: Place[],
  excludedIds: Set<string>,
  startPoint: { lat: number; lng: number },
  seed = 0,
  date: Date = new Date(),
  includeFood = true
): SavedItinerary {
  const sunset = getMilanSunset(date);
  const slots = buildSlots(sunset.totalMinutes, includeFood);

  const isFood = (p: Place) => p.category === "food" || p.category === "aperitivo";
  const available = allPlaces.filter(
    (p) => !excludedIds.has(p.id) && (includeFood || !isFood(p))
  );
  const usedIds = new Set<string>();
  const stops: ItineraryStop[] = [];

  let anchor = startPoint;

  const scoreOffset = (idx: number, salt: number) =>
    ((idx * 31 + salt * 17) % 11) * 220;

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    const matchCategory = (p: Place) =>
      slot.preferredCategories.includes(p.category) ||
      (slot.preferredCategories.includes("food") && p.category === "aperitivo");

    let candidates = available.filter(
      (p) => !usedIds.has(p.id) && matchCategory(p)
    );
    if (candidates.length === 0) {
      candidates = available.filter((p) => !usedIds.has(p.id));
    }
    if (candidates.length === 0) break;

    const ranked = candidates
      .map((p, idx) => {
        const dist = haversineMeters(anchor.lat, anchor.lng, p.lat, p.lng);
        const curatedBonus = p.source === "curated" ? -500 : 0;
        const shuffleNoise = seed > 0 ? scoreOffset(idx + i * 7, seed) : 0;
        return { p, score: dist + curatedBonus + shuffleNoise };
      })
      .sort((a, b) => a.score - b.score);

    const pickIdx = seed > 0 ? seed % Math.min(3, ranked.length) : 0;
    const chosen = ranked[pickIdx].p;
    usedIds.add(chosen.id);
    anchor = { lat: chosen.lat, lng: chosen.lng };

    stops.push({
      order: stops.length + 1,
      timeLabel: formatHHMM(slot.timeMinutes),
      slotLabel: slot.slotLabel,
      place: chosen,
    });
  }

  return {
    id: `it-${date.toISOString().slice(0, 10)}-${seed}-${includeFood ? "food" : "nofood"}`,
    dateLabel: date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    }),
    sunsetLabel: sunset.label,
    dayNote: pickDayNote(date, sunset.label),
    includeFood,
    stops,
    createdAt: date.toISOString(),
  };
}

export function loadSavedItinerary(): SavedItinerary | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ITINERARY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedItinerary;
    return Array.isArray(parsed?.stops) && parsed.stops.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function saveItinerary(itinerary: SavedItinerary | null): void {
  if (typeof window === "undefined") return;
  try {
    if (!itinerary) {
      window.localStorage.removeItem(ITINERARY_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(ITINERARY_STORAGE_KEY, JSON.stringify(itinerary));
  } catch {
    // Ignore storage quota errors
  }
}