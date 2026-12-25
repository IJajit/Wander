import { haversineMeters } from "./geo";
import type { Place, PlaceCategory } from "./types";

const USER_AGENT = "WanderCulturalGuide/1.0 (https://github.com/IJajit/Wander)";

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 6000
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

const BAD_WIKI_PATTERNS = [
  "soncino's castle",
  "soncino castle",
  "death and ",
  "state funeral",
  "metropolitan city of",
  "province of ",
  "centro diaz",
  "headquarters",
  "office building",
  "starbucks",
  "policlinico",
  "noli me tangere",
  "piazza fontana bombing",
  "basilica vetus",
];

function isValidWikiPlace(title: string): boolean {
  const t = title.trim().toLowerCase();
  return !BAD_WIKI_PATTERNS.some((p) => t.includes(p));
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
  limit = 16
): Promise<WikiGeoResult[]> {
  const params = new URLSearchParams({
    action: "query",
    list: "geosearch",
    gscoord: `${lat}|${lng}`,
    gsradius: String(Math.min(10000, Math.max(150, radiusMeters))),
    gslimit: String(limit),
    format: "json",
    origin: "*",
  });
  try {
    const res = await fetchWithTimeout(
      `https://en.wikipedia.org/w/api.php?${params.toString()}`,
      { next: { revalidate: 3600 } },
      5500
    );
    if (!res.ok) return [];
    const data = await res.json();
    return ((data?.query?.geosearch ?? []) as WikiGeoResult[]).filter((w) => isValidWikiPlace(w.title));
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

const GENERIC_NON_PLACE_NAMES = new Set([
  "duomo",
  "guastalla",
  "brera",
  "isola",
  "navigli",
  "porta venezia",
  "porta romana",
  "porta nuova",
  "porta ticinese",
  "porta garibaldi",
  "magenta",
  "centro storico",
  "cordusio",
  "verziere",
  "park",
  "garden",
  "parco",
  "giardino",
  "giardini",
  "piazza",
  "cortile",
  "playground",
  "fountain",
  "milano",
  "milan",
]);

export async function fetchWikipediaSummary(
  title: string,
  near?: { lat: number; lng: number; maxMeters?: number }
): Promise<WikiSummary | null> {
  const cleanTitle = title.trim();
  if (!cleanTitle) return null;
  // Never look up a generic single word/district name that collides with other cities or dictionary entries
  if (GENERIC_NON_PLACE_NAMES.has(cleanTitle.toLowerCase())) return null;

  for (const lang of ["en", "it"] as const) {
    try {
      const res = await fetchWithTimeout(
        `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanTitle)}`,
        { next: { revalidate: 3600 } },
        5500
      );
      if (!res.ok) continue;
      const data = await res.json();
      if (!data?.extract || data?.type === "disambiguation") continue;

      // Geo-verify: reject Wikipedia articles that belong to a different city/region (e.g. Guastalla town!)
      const coord = data?.coordinates;
      if (near && coord && Number.isFinite(coord.lat) && Number.isFinite(coord.lon)) {
        const dist = haversineMeters(near.lat, near.lng, Number(coord.lat), Number(coord.lon));
        if (dist > (near.maxMeters ?? 6000)) continue;
      }

      // Reject foreign-city articles when caller expects Milan
      const desc = String(data?.description ?? "").toLowerCase();
      if (
        near &&
        (desc.includes("reggio emilia") ||
          desc.includes("italian word") ||
          desc.includes("disambiguation") ||
          (desc.includes("comune") && !desc.includes("milan")))
      ) {
        continue;
      }

      return {
        title: data.title ?? cleanTitle,
        extract: data.extract,
        description: data.description,
        thumbnail: data.thumbnail?.source,
        contentUrl: data.content_urls?.desktop?.page,
      };
    } catch {
      continue;
    }
  }
  return null;
}

interface NominatimItem {
  place_id: number;
  osm_type?: string;
  osm_id?: number;
  lat: string;
  lon: string;
  name?: string;
  display_name?: string;
  class?: string;
  type?: string;
  address?: {
    road?: string;
    house_number?: string;
    suburb?: string;
    quarter?: string;
    neighbourhood?: string;
    city_district?: string;
    city?: string;
  };
}

const CATEGORY_NOMINATIM_QUERIES: Record<
  string,
  Array<{ q: string; category: PlaceCategory; limit: number }>
> = {
  museums: [{ q: "museum", category: "museums", limit: 22 }],
  parks: [
    { q: "park", category: "parks", limit: 25 },
    { q: "garden", category: "parks", limit: 15 },
  ],
  art: [
    { q: "art gallery", category: "art", limit: 15 },
    { q: "theatre", category: "art", limit: 10 },
  ],
  food: [
    { q: "restaurant", category: "food", limit: 16 },
    { q: "bakery", category: "food", limit: 8 },
    { q: "bar", category: "food", limit: 10 },
    { q: "cafe", category: "food", limit: 8 },
  ],
  aperitivo: [
    { q: "bar", category: "aperitivo", limit: 18 },
    { q: "cafe", category: "aperitivo", limit: 10 },
  ],
  history: [
    { q: "church", category: "history", limit: 15 },
    { q: "monument", category: "history", limit: 10 },
  ],
  hidden: [
    { q: "library", category: "hidden", limit: 10 },
    { q: "viewpoint", category: "hidden", limit: 8 },
    { q: "historic", category: "hidden", limit: 10 },
  ],
  all: [
    { q: "museum", category: "museums", limit: 8 },
    { q: "park", category: "parks", limit: 6 },
    { q: "art gallery", category: "art", limit: 6 },
    { q: "church", category: "history", limit: 8 },
    { q: "restaurant", category: "food", limit: 8 },
    { q: "bar", category: "aperitivo", limit: 6 },
  ],
};

function computeViewbox(lat: number, lng: number, radiusMeters: number): string {
  const latDelta = radiusMeters / 111320;
  const lngDelta =
    radiusMeters / (111320 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
  // Nominatim viewbox format: left(minLng),top(maxLat),right(maxLng),bottom(minLat)
  const left = (lng - lngDelta).toFixed(5);
  const top = (lat + latDelta).toFixed(5);
  const right = (lng + lngDelta).toFixed(5);
  const bottom = (lat - latDelta).toFixed(5);
  return `${left},${top},${right},${bottom}`;
}

export function classifyWikiTitle(title: string): PlaceCategory {
  const t = title.toLowerCase();

  // Museums first (most specific)
  if (
    t.includes("museum") ||
    t.includes("museo") ||
    t.includes("pinacoteca") ||
    t.includes("casa museo") ||
    t.includes("observatory") ||
    t.includes("planetarium")
  ) {
    return "museums";
  }

  // Parks & Gardens
  if (
    t.includes("park") ||
    t.includes("parco") ||
    t.includes("garden") ||
    t.includes("giardin") ||
    t.includes("orto botanico") ||
    t.includes("biblioteca degli alberi")
  ) {
    return "parks";
  }

  // Historic shopping arcades belong in History, NOT Art & Design
  if (t.includes("galleria vittorio emanuele")) {
    return "history";
  }

  // Art & Design (galleries, theatres, opera, fondazione, contemporary art)
  if (
    t.includes("art gallery") ||
    t.includes("galleria d'arte") ||
    t.includes("gallerie d'italia") ||
    t.includes("gallerie di piazza") ||
    t.includes("fondazione") ||
    t.includes("triennale") ||
    t.includes("theatre") ||
    t.includes("theater") ||
    t.includes("teatro") ||
    t.includes("la scala") ||
    t.includes("academy of fine arts") ||
    t.includes("brera academy") ||
    t.includes("sculpture") ||
    t.includes("fresco") ||
    t.includes("last supper") ||
    t.includes("noli me tangere")
  ) {
    return "art";
  }

  // Local Food (restaurants, cafes, historic bars, bakeries)
  if (
    t.includes("restaurant") ||
    t.includes("trattoria") ||
    t.includes("osteria") ||
    t.includes("pasticceria") ||
    t.includes("bakery") ||
    t.includes("caffè") ||
    t.includes("caffe") ||
    t.includes("cafe") ||
    t.includes("bar ") ||
    t.startsWith("bar ") ||
    t.includes("roastery")
  ) {
    return "food";
  }

  // History (churches, saints, crypts, basilicas, palaces, towers, arches, gates, monuments, piazzas)
  if (
    t.includes("church") ||
    t.includes("chiesa") ||
    t.includes("basilica") ||
    t.includes("duomo") ||
    t.includes("cathedral") ||
    t.includes("chapel") ||
    t.includes("cappella") ||
    t.includes("crypt") ||
    t.includes("cripta") ||
    t.includes("abbey") ||
    t.includes("abbazia") ||
    t.includes("monaster") ||
    t.includes("convent") ||
    t.includes("san ") ||
    t.includes("santa ") ||
    t.includes("santo ") ||
    t.includes("sant'") ||
    t.includes("palazzo") ||
    t.includes("casa ") ||
    t.includes("villa ") ||
    t.includes("castello") ||
    t.includes("castle") ||
    t.includes("piazza") ||
    t.includes("loggia") ||
    t.includes("torre") ||
    t.includes("tower") ||
    t.includes("arch") ||
    t.includes("arco") ||
    t.includes("porta ") ||
    t.includes("column") ||
    t.includes("colonne") ||
    t.includes("monument") ||
    t.includes("via ")
  ) {
    return "history";
  }

  return "hidden";
}

export async function fetchOverpassNearby(
  lat: number,
  lng: number,
  radiusMeters = 1200,
  category?: string
): Promise<Place[]> {
  const r = Math.min(12000, Math.max(250, radiusMeters));
  const viewbox = computeViewbox(lat, lng, r);
  const key = category && category in CATEGORY_NOMINATIM_QUERIES ? category : "all";
  const queries = CATEGORY_NOMINATIM_QUERIES[key];

  const results = await Promise.all(
    queries.map(async ({ q, category: cat, limit }) => {
      try {
        const params = new URLSearchParams({
          format: "json",
          q,
          viewbox,
          bounded: "1",
          limit: String(limit),
          addressdetails: "1",
        });
        const res = await fetchWithTimeout(
          `https://nominatim.openstreetmap.org/search?${params.toString()}`,
          { next: { revalidate: 1800 } },
          5500
        );
        if (!res.ok) return [] as Place[];
        const items: NominatimItem[] = await res.json();
        if (!Array.isArray(items)) return [] as Place[];

        return items
          .map((item): Place | null => {
            const rawName =
              item.name?.trim() || item.display_name?.split(",")[0]?.trim() || "";
            if (!rawName || rawName.length < 2 || GENERIC_NON_PLACE_NAMES.has(rawName.toLowerCase())) return null;

            const elLat = Number(item.lat);
            const elLng = Number(item.lon);
            if (!Number.isFinite(elLat) || !Number.isFinite(elLng)) return null;

            const addr = item.address ?? {};
            const address =
              [addr.road, addr.house_number].filter(Boolean).join(" ") ||
              undefined;
            const neighborhood =
              addr.quarter ??
              addr.neighbourhood ??
              addr.suburb ??
              addr.city_district ??
              addr.city ??
              "Nearby";

            const kind = (item.type ?? cat).replace(/_/g, " ");
            const brief =
              kind.charAt(0).toUpperCase() +
              kind.slice(1) +
              (address ? ` · ${address}` : "");

            return {
              id: `nom-${item.osm_type ?? "n"}-${item.osm_id ?? item.place_id}`,
              name: rawName,
              category: cat,
              neighborhood,
              lat: elLat,
              lng: elLng,
              shortBrief: brief,
              history:
                "OpenStreetMap live entry — loading story context.",
              culturalNote: `Located in ${neighborhood}. Tap the location link above for walking directions.`,
              address,
              source: "osm",
              wikiTitle:
                (cat === "museums" || cat === "parks" || cat === "history" || cat === "art") && rawName.split(/\s+/).length >= 2
                  ? rawName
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
  radiusMeters = 1200,
  category?: string
): Promise<{ osmPlaces: Place[]; wikiPlaces: WikiGeoResult[] }> {
  const [osmPlaces, wikiPlaces] = await Promise.all([
    fetchOverpassNearby(lat, lng, radiusMeters, category),
    fetchWikipediaNearby(lat, lng, Math.max(radiusMeters, 1800), 60),
  ]);
  return { osmPlaces, wikiPlaces };
}