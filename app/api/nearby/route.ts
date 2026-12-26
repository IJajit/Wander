import { NextRequest, NextResponse } from "next/server";
import { clampRadius, dedupePlaces, haversineMeters, isValidLatLng } from "@/lib/geo";
import { fetchGooglePlacesNearby } from "@/lib/googlePlaces";
import { classifyWikiTitle, fetchNearbyCombined } from "@/lib/openData";
import type { Place } from "@/lib/types";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const radius = clampRadius(searchParams.get("radius"), 1200);
  const category = searchParams.get("category") ?? "all";

  if (!isValidLatLng(lat, lng)) {
    return NextResponse.json(
      { error: "Invalid lat or lng parameters." },
      { status: 400 }
    );
  }

  // Curated dataset already covers all 26 verified Milan parks & gardens inside A50/A51/A4.
  // Skip noisy/mis-named live OSM & Wikipedia park polygons (e.g. "Guastalla", "Duomo", wrong botanical gardens).
  if (category === "parks" || category === "food" || category === "aperitivo") {
    return NextResponse.json(
      { center: { lat, lng }, radius, source: "curated-only", osmPlaces: [], wikiPlaces: [] },
      { headers: { "Cache-Control": "public, s-maxage=86400" } }
    );
  }

  // 1. Prefer Google Places API (New) when GOOGLE_PLACES_API_KEY is configured and within the free-tier daily cap
  const googlePlaces = await fetchGooglePlacesNearby(lat, lng, radius, category);
  if (googlePlaces && googlePlaces.length > 0) {
    const merged = dedupePlaces(googlePlaces).sort(
      (a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0)
    );
    return NextResponse.json(
      {
        center: { lat, lng },
        radius,
        source: "google-places",
        osmPlaces: merged,
        wikiPlaces: [],
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
        },
      }
    );
  }

  // 2. Free fallback: OpenStreetMap Nominatim + Wikipedia GeoSearch
  const { osmPlaces, wikiPlaces } = await fetchNearbyCombined(
    lat,
    lng,
    radius,
    category
  );

  const wikiCards: Place[] = wikiPlaces.map((w) => {
    const cat = classifyWikiTitle(w.title);
    return {
      id: `wiki-${w.pageid}`,
      name: w.title,
      category: cat,
      neighborhood: "Nearby",
      lat: w.lat,
      lng: w.lon,
      shortBrief: "Historic & cultural landmark",
      history: "Fetching live Wikipedia context for this landmark…",
      culturalNote: "",
      source: "wikipedia",
      wikiTitle: w.title,
      distanceMeters: haversineMeters(lat, lng, w.lat, w.lon),
    };
  });

  const filteredWiki = wikiCards.filter(
    (w) => category === "all" || w.category === category
  );
  const merged: Place[] = dedupePlaces([...osmPlaces, ...filteredWiki])
    .filter((p) => p.category !== "parks" && p.category !== "food" && p.category !== "aperitivo")
    .sort((a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0));

  return NextResponse.json(
    {
      center: { lat, lng },
      radius,
      source: "open-data",
      osmPlaces: merged,
      wikiPlaces,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
      },
    }
  );
}