import { NextRequest, NextResponse } from "next/server";
import { clampRadius, isValidLatLng } from "@/lib/geo";
import { fetchNearbyCombined } from "@/lib/openData";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const radius = clampRadius(searchParams.get("radius"), 650);
  const category = searchParams.get("category") ?? undefined;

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

  return NextResponse.json(
    {
      center: { lat, lng },
      radius,
      osmPlaces,
      wikiPlaces,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
