import { haversineMeters } from "./geo";
import type { Place, PlaceCategory } from "./types";

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

const USER_AGENT = "WanderCulturalGuide/1.0 (https://github.com/wander-guide)";

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 7000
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
      6000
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
      6000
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

interface OverpassElement {
  id: number;
  type: "node" | "way" | "relation";
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

function classifyOsmTags(tags: Record<string, string>): PlaceCategory {
  if (tags.tourism === "museum") {
    return "museums";
  }
  if (tags.leisure === "park" || tags.leisure === "garden") {
    return "parks";
  }
  if (tags.tourism === "gallery" || tags.amenity === "arts_centre" || tags.amenity === "theatre") {
    return "art";
  }
  if (tags.amenity === "bar" || tags.amenity === "pub" || tags.amenity === "wine_bar") {
    return "aperitivo";
  }
  if (tags.amenity === "restaurant" || tags.amenity === "cafe" || tags.shop === "bakery" || tags.shop === "pastry") {
    return "food";
  }
  if (tags.historic || tags.amenity === "place_of_worship" || tags.tourism === "attraction") {
    return "history";
  }
  return "hidden";
}

function formatOsmAddress(tags: Record<string, string>): string | undefined {
  const parts = [tags["addr:street"], tags["addr:housenumber"]].filter(Boolean);
  if (parts.length === 0) return undefined;
  return parts.join(" ");
}

function describeOsmTags(tags: Record<string, string>): string {
  const bits: string[] = [];
  if (tags.cuisine) bits.push(`${tags.cuisine.replace(/;/g, ", ")} kitchen`);
  if (tags.historic) bits.push(`historic ${tags.historic.replace(/_/g, " ")}`);
  if (tags.tourism) bits.push(tags.tourism.replace(/_/g, " "));
  if (tags.amenity) bits.push(tags.amenity.replace(/_/g, " "));
  if (tags.architect) bits.push(`architect: ${tags.architect}`);
  if (tags.start_date) bits.push(`dating to ${tags.start_date}`);
  if (bits.length === 0) return "Local point of interest mapped on OpenStreetMap.";
  const sentence = bits.join(" · ");
  return sentence.charAt(0).toUpperCase() + sentence.slice(1) + ".";
}

export async function fetchOverpassNearby(
  lat: number,
  lng: number,
  radiusMeters = 600,
  category?: string
): Promise<Place[]> {
  const r = Math.min(4000, Math.max(200, radiusMeters));
  let selectors = `
    node["historic"]["name"](around:${r},${lat},${lng});
    node["tourism"~"^(museum|gallery|attraction|viewpoint)$"]["name"](around:${r},${lat},${lng});
    node["amenity"~"^(restaurant|cafe|bar|theatre|arts_centre)$"]["name"](around:${r},${lat},${lng});
    way["historic"]["name"](around:${r},${lat},${lng});
    way["tourism"~"^(museum|gallery|attraction)$"]["name"](around:${r},${lat},${lng});
  `;

  if (category === "food") {
    selectors = `
      node["amenity"~"^(restaurant|cafe)$"]["name"](around:${r},${lat},${lng});
      node["shop"~"^(bakery|pastry)$"]["name"](around:${r},${lat},${lng});
    `;
  } else if (category === "aperitivo") {
    selectors = `node["amenity"~"^(bar|pub|wine_bar)$"]["name"](around:${r},${lat},${lng});`;
  } else if (category === "museums") {
    selectors = `
      node["tourism"="museum"]["name"](around:${r},${lat},${lng});
      way["tourism"="museum"]["name"](around:${r},${lat},${lng});
    `;
  } else if (category === "parks") {
    selectors = `
      node["leisure"~"^(park|garden)$"]["name"](around:${r},${lat},${lng});
      way["leisure"~"^(park|garden)$"]["name"](around:${r},${lat},${lng});
    `;
  } else if (category === "art") {
    selectors = `
      node["tourism"~"^(gallery|artwork)$"]["name"](around:${r},${lat},${lng});
      node["amenity"~"^(arts_centre|theatre)$"]["name"](around:${r},${lat},${lng});
      way["tourism"~"^(gallery|arts_centre)$"]["name"](around:${r},${lat},${lng});
    `;
  } else if (category === "hidden") {
    selectors = `
      node["tourism"="viewpoint"]["name"](around:${r},${lat},${lng});
      node["amenity"~"^(fountain|library)$"]["name"](around:${r},${lat},${lng});
      node["historic"~"^(wayside_shrine|memorial|monument|arch|ruins)$"]["name"](around:${r},${lat},${lng});
    `;
  } else if (category === "history") {
    selectors = `
      node["historic"]["name"](around:${r},${lat},${lng});
      node["amenity"="place_of_worship"]["name"](around:${r},${lat},${lng});
      way["historic"]["name"](around:${r},${lat},${lng});
    `;
  }

  const query = `[out:json][timeout:10];(${selectors});out center 40;`;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetchWithTimeout(
        endpoint,
        {
          method: "POST",
          body: `data=${encodeURIComponent(query)}`,
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
        },
        7500
      );
      if (!res.ok) continue;
      const data = await res.json();
      const elements: OverpassElement[] = data?.elements ?? [];
      const seen = new Set<string>();
      const places: Place[] = [];

      for (const el of elements) {
        const tags = el.tags ?? {};
        const name = tags.name?.trim();
        if (!name) continue;
        const key = name.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);

        const elLat = el.lat ?? el.center?.lat;
        const elLng = el.lon ?? el.center?.lon;
        if (elLat === undefined || elLng === undefined) continue;

        places.push({
          id: `osm-${el.type}-${el.id}`,
          name,
          category: classifyOsmTags(tags),
          neighborhood: tags["addr:suburb"] ?? tags["addr:quarter"] ?? "Nearby",
          lat: elLat,
          lng: elLng,
          shortBrief: describeOsmTags(tags),
          history: tags.description ?? "OpenStreetMap live entry — tap Ask the Guide or fetch Wikipedia context for deeper history.",
          culturalNote: tags.cuisine
            ? `Open for local ${tags.cuisine.replace(/;/g, ", ")} dining.`
            : "Discovered live via OpenStreetMap around your current area.",
          address: formatOsmAddress(tags),
          hours: tags.opening_hours,
          website: tags.website ?? tags["contact:website"],
          source: "osm",
          wikiTitle: tags.wikipedia?.replace(/^en:/, ""),
          distanceMeters: haversineMeters(lat, lng, elLat, elLng),
        });
      }

      return places.sort(
        (a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0)
      );
    } catch {
      continue;
    }
  }

  return [];
}

export async function fetchNearbyCombined(
  lat: number,
  lng: number,
  radiusMeters = 650,
  category?: string
): Promise<{ osmPlaces: Place[]; wikiPlaces: WikiGeoResult[] }> {
  const [osmPlaces, wikiPlaces] = await Promise.all([
    fetchOverpassNearby(lat, lng, radiusMeters, category),
    fetchWikipediaNearby(lat, lng, Math.max(radiusMeters, 800), 12),
  ]);
  return { osmPlaces, wikiPlaces };
}
