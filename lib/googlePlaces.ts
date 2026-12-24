import { haversineMeters } from "./geo";
import type { Place, PlaceCategory } from "./types";

const PLACES_SEARCH_URL = "https://places.googleapis.com/v1/places:searchNearby";

// Hard free-tier safety guardrail: max live Google Places requests per server instance per UTC day.
// Default 100/day (~3,000/month) keeps usage comfortably inside Google's free monthly allowance.
// Set a matching daily quota cap in Google Cloud Console for hard billing protection.
const DEFAULT_DAILY_LIMIT = 100;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface CacheEntry {
  expiresAt: number;
  places: Place[];
}

const placesCache = new Map<string, CacheEntry>();
let quotaDay = new Date().toISOString().slice(0, 10);
let dailyCallCount = 0;

function getDailyLimit(): number {
  const parsed = Number(process.env.GOOGLE_PLACES_DAILY_LIMIT);
  if (Number.isFinite(parsed) && parsed > 0) return Math.floor(parsed);
  return DEFAULT_DAILY_LIMIT;
}

function canCallGooglePlaces(): boolean {
  const key = process.env.GOOGLE_PLACES_API_KEY?.trim();
  if (!key) return false;
  const today = new Date().toISOString().slice(0, 10);
  if (today !== quotaDay) {
    quotaDay = today;
    dailyCallCount = 0;
  }
  return dailyCallCount < getDailyLimit();
}

export function hasGooglePlacesKey(): boolean {
  return Boolean(process.env.GOOGLE_PLACES_API_KEY?.trim());
}

const CATEGORY_INCLUDED_TYPES: Record<string, string[]> = {
  museums: ["museum"],
  art: ["art_gallery", "performing_arts_theater", "cultural_center"],
  parks: ["park", "garden", "botanical_garden"],
  history: ["historical_landmark", "historical_place", "church", "monument"],
  hidden: ["tourist_attraction", "library", "cultural_landmark"],
  food: ["restaurant", "bakery", "cafe", "bar"],
  all: [
    "museum",
    "art_gallery",
    "park",
    "historical_landmark",
    "church",
    "restaurant",
    "cafe",
  ],
};

function mapGoogleTypeToCategory(types: string[] = []): PlaceCategory {
  const set = new Set(types);
  if (set.has("museum")) return "museums";
  if (set.has("park") || set.has("garden") || set.has("botanical_garden")) return "parks";
  if (set.has("art_gallery") || set.has("performing_arts_theater") || set.has("cultural_center")) return "art";
  if (set.has("restaurant") || set.has("bakery") || set.has("cafe") || set.has("bar")) return "food";
  if (set.has("historical_landmark") || set.has("historical_place") || set.has("church") || set.has("monument")) return "history";
  return "hidden";
}

interface GooglePlaceResult {
  id: string;
  displayName?: { text?: string };
  location?: { latitude?: number; longitude?: number };
  formattedAddress?: string;
  regularOpeningHours?: { weekdayDescriptions?: string[] };
  websiteUri?: string;
  primaryType?: string;
  types?: string[];
}

export async function fetchGooglePlacesNearby(
  lat: number,
  lng: number,
  radiusMeters = 1500,
  category = "all"
): Promise<Place[] | null> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  if (!apiKey) return null;

  const r = Math.min(8000, Math.max(300, Math.round(radiusMeters / 250) * 250));
  const key = category in CATEGORY_INCLUDED_TYPES ? category : "all";
  const cacheKey = `${key}:${lat.toFixed(3)}:${lng.toFixed(3)}:${r}`;

  const cached = placesCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.places;
  }

  // Enforce hard daily free-tier safety limit
  if (!canCallGooglePlaces()) {
    return null;
  }

  dailyCallCount += 1;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch(PLACES_SEARCH_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        // Minimal FieldMask to stay in the lowest-cost SKU tier (no reviews/photos blobs)
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.location,places.formattedAddress,places.regularOpeningHours.weekdayDescriptions,places.websiteUri,places.primaryType,places.types",
      },
      body: JSON.stringify({
        includedTypes: CATEGORY_INCLUDED_TYPES[key],
        maxResultCount: 20,
        rankPreference: "POPULARITY",
        locationRestriction: {
          circle: {
            center: { latitude: lat, longitude: lng },
            radius: r,
          },
        },
      }),
      signal: controller.signal,
    });

    if (!res.ok) return null;
    const data = await res.json();
    const rawPlaces: GooglePlaceResult[] = Array.isArray(data?.places)
      ? data.places
      : [];

    const places: Place[] = rawPlaces
      .map((gp): Place | null => {
        const name = gp.displayName?.text?.trim();
        const pLat = gp.location?.latitude;
        const pLng = gp.location?.longitude;
        if (!name || typeof pLat !== "number" || typeof pLng !== "number") {
          return null;
        }
        const cat = mapGoogleTypeToCategory(gp.types);
        const typeLabel = (gp.primaryType ?? cat).replace(/_/g, " ");
        const shortAddress = gp.formattedAddress?.split(",")[0]?.trim();
        const todayIdx = (new Date().getDay() + 6) % 7; // Mon=0 .. Sun=6
        const todayHours = gp.regularOpeningHours?.weekdayDescriptions?.[todayIdx];

        return {
          id: `gp-${gp.id}`,
          name,
          category: key === "all" ? cat : (key as PlaceCategory),
          neighborhood: shortAddress ?? "Milan",
          lat: pLat,
          lng: pLng,
          shortBrief:
            typeLabel.charAt(0).toUpperCase() +
            typeLabel.slice(1) +
            (shortAddress ? ` · ${shortAddress}` : ""),
          history:
            "OpenStreetMap live entry — tap Explore or Wikipedia for deeper history.",
          culturalNote: "",
          address: gp.formattedAddress,
          hours: todayHours,
          website: gp.websiteUri,
          source: "osm",
          wikiTitle:
            cat === "museums" || cat === "history" || cat === "parks" || cat === "art"
              ? name
              : undefined,
          distanceMeters: haversineMeters(lat, lng, pLat, pLng),
        };
      })
      .filter((p): p is Place => p !== null);

    placesCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      places,
    });

    return places;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}