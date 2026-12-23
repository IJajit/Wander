import { haversineMeters } from "./geo";
import type { Place, PlaceCategory } from "./types";

const USER_AGENT = "WanderCulturalGuide/1.0 (https://github.com/IJajit/Wander)";

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 5500
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        "User-Agent": USER_AGENT,
        ...(init.headers ?? {}),
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

export interface WikiGeoResult {
  pageid: number;
  title: string;
  lat: number;
  lon: number;
  dist: number;
}

export async function fetchWikipediaNearby(
  lat: number,
  lng: number,
  radiusMeters = 800,
  limit = 12
): Promise<WikiGeoResult[]> {
  const params = new URLSearchParams({
    action: "query",
    list: "geosearch",
    gscoord: `${lat}|${lng}`,
    gsradius: String(Math.min(10000, Math.max(100, radiusMeters))),
    gslimit: String(limit),
    format: "json",
    origin: "*",
  });
  try {
    const res = await fetchWithTimeout(
      `https://en.wikipedia.org/w/api.php?${params.toString()}`,
      { next: { revalidate: 3600 } },
      5000
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.query?.geosearch ?? []) as WikiGeoResult[];
  } catch {
    return [];
  }
}

export interface WikiSummary {
  title: string;
  extract: string;
  description?: string;
  thumbnail?: string;
  contentUrl?: string;
}

export async function fetchWikipediaSummary(
  title: string
): Promise<WikiSummary | null> {
  const cleanTitle = title.trim();
  if (!cleanTitle) return null;
  try {
    const res = await fetchWithTimeout(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanTitle)}`,
      { next: { revalidate: 3600 } },
      5000
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.extract) return null;
    return {
      title: data.title ?? cleanTitle,
      extract: data.extract,
      description: data.description,
      thumbnail: data.thumbnail?.source,
      contentUrl: data.content_urls?.desktop?.page,
    };
  } catch {
    return null;
  }
}

interface PhotonFeature {
  geometry?: { coordinates?: [number, number] };
  properties?: {
    osm_id?: number;
    osm_type?: string;
    osm_key?: string;
    osm_value?: string;
    name?: string;
    street?: string;
    housenumber?: string;
    district?: string;
    city?: string;
    locality?: string;
  };
}

const CATEGORY_PHOTON_QUERIES: Record<
  string,
  Array<{ q: string; osmTag: string; category: PlaceCategory }>
> = {
  museums: [{ q: "m", osmTag: "tourism:museum", category: "museums" }],
  parks: [
    { q: "p", osmTag: "leisure:park", category: "parks" },
    { q: "g", osmTag: "leisure:garden", category: "parks" },
  ],
  art: [
    { q: "a", osmTag: "tourism:gallery", category: "art" },
    { q: "t", osmTag: "amenity:theatre", category: "art" },
    { q: "a", osmTag: "amenity:arts_centre", category: "art" },
  ],
  food: [
    { q: "a", osmTag: "amenity:restaurant", category: "food" },
    { q: "p", osmTag: "shop:bakery", category: "food" },
  ],
  aperitivo: [
    { q: "b", osmTag: "amenity:bar", category: "aperitivo" },
    { q: "c", osmTag: "amenity:cafe", category: "aperitivo" },
  ],
  history: [
    { q: "a", osmTag: "historic", category: "history" },
    { q: "s", osmTag: "amenity:place_of_worship", category: "history" },
  ],
  hidden: [
    { q: "v", osmTag: "tourism:viewpoint", category: "hidden" },
    { q: "b", osmTag: "amenity:library", category: "hidden" },
    { q: "m", osmTag: "historic:memorial", category: "hidden" },
  ],
  all: [
    { q: "m", osmTag: "tourism:museum", category: "museums" },
    { q: "p", osmTag: "leisure:park", category: "parks" },
    { q: "a", osmTag: "tourism:gallery", category: "art" },
    { q: "a", osmTag: "amenity:restaurant", category: "food" },
    { q: "b", osmTag: "amenity:bar", category: "aperitivo" },
  ],
};

function computeBbox(lat: number, lng: number, radiusMeters: number): string {
  const latDelta = radiusMeters / 111320;
  const lngDelta = radiusMeters / (111320 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
  const minLng = (lng - lngDelta).toFixed(5);
  const minLat = (lat - latDelta).toFixed(5);
  const maxLng = (lng + lngDelta).toFixed(5);
  const maxLat = (lat + latDelta).toFixed(5);
  return `${minLng},${minLat},${maxLng},${maxLat}`;
}

export async function fetchOverpassNearby(
  lat: number,
  lng: number,
  radiusMeters = 800,
  category?: string
): Promise<Place[]> {
  const r = Math.min(4000, Math.max(200, radiusMeters));
  const bbox = computeBbox(lat, lng, r);
  const key = category && category in CATEGORY_PHOTON_QUERIES ? category : "all";
  const queries = CATEGORY_PHOTON_QUERIES[key];
  const limitPerQuery = key === "all" ? 5 : 14;

  const results = await Promise.all(
    queries.map(async ({ q, osmTag, category: fallbackCat }) => {
      try {
        const params = new URLSearchParams({
          q,
          osm_tag: osmTag,
          bbox,
          lat: String(lat),
          lon: String(lng),
          limit: String(limitPerQuery),
        });
        const res = await fetchWithTimeout(
          `https://photon.komoot.io/api/?${params.toString()}`,
          { next: { revalidate: 1800 } },
          5000
        );
        if (!res.ok) return [] as Place[];
        const data = await res.json();
        const features: PhotonFeature[] = data?.features ?? [];

        return features
          .map((f): Place | null => {
            const props = f.properties ?? {};
            const name = props.name?.trim();
            if (!name) return null;
            const [elLng, elLat] = f.geometry?.coordinates ?? [];
            if (typeof elLat !== "number" || typeof elLng !== "number") return null;

            const address = [props.street, props.housenumber].filter(Boolean).join(" ") || undefined;
            const neighborhood =
              props.district ?? props.locality ?? props.city ?? "Nearby";
            const kindLabel = (props.osm_value ?? fallbackCat).replace(/_/g, " ");
            const brief =
              kindLabel.charAt(0).toUpperCase() +
              kindLabel.slice(1) +
              (address ? ` · ${address}` : "");

            return {
              id: `osm-${props.osm_type ?? "n"}-${props.osm_id ?? name}`,
              name,
              category: fallbackCat,
              neighborhood,
              lat: elLat,
              lng: elLng,
              shortBrief: brief,
              history: `OpenStreetMap live entry — tap Ask the Guide or Wikipedia for deeper context.`,
              culturalNote: `Located in ${neighborhood}. Click the location link above for walking directions.`,
              address,
              source: "osm",
              wikiTitle:
                fallbackCat === "museums" ||
                fallbackCat === "parks" ||
                fallbackCat === "history"
                  ? name
                  : undefined,
              distanceMeters: haversineMeters(lat, lng, elLat, elLng),
            };
          })
          .filter((p): p is Place => p !== null);
      } catch {
        return [] as Place[];
      }
    })
  );

  const seen = new Set<string>();
  const merged: Place[] = [];
  for (const list of results) {
    for (const p of list) {
      const k = p.name.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      merged.push(p);
    }
  }

  return merged.sort((a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0));
}

export async function fetchNearbyCombined(
  lat: number,
  lng: number,
  radiusMeters = 800,
  category?: string
): Promise<{ osmPlaces: Place[]; wikiPlaces: WikiGeoResult[] }> {
  const [osmPlaces, wikiPlaces] = await Promise.all([
    fetchOverpassNearby(lat, lng, radiusMeters, category),
    fetchWikipediaNearby(lat, lng, Math.max(radiusMeters, 600), 10),
  ]);
  return { osmPlaces, wikiPlaces };
}