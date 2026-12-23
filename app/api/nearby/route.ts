import { NextRequest, NextResponse } from "next/server";
import { clampRadius, haversineMeters, isValidLatLng } from "@/lib/geo";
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
      culturalNote: "Discovered live via Wikipedia GeoSearch inside your current view.",
      source: "wikipedia",
      wikiTitle: w.title,
      distanceMeters: haversineMeters(lat, lng, w.lat, w.lon),
    };
  });

  // Merge OSM + classified Wikipedia places cleanly
  const seen = new Set(osmPlaces.map((p) => p.name.toLowerCase()));
  const merged: Place[] = [...osmPlaces];
  for (const w of wikiCards) {
    const k = w.name.toLowerCase();
    if (seen.has(k)) continue;
    if (category !== "all" && w.category !== category) continue;
    seen.add(k);
    merged.push(w);
  }

  merged.sort((a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0));

  return NextResponse.json(
    {
      center: { lat, lng },
      radius,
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