import { NextRequest, NextResponse } from "next/server";
import { isValidLatLng } from "@/lib/geo";
import { fetchWikipediaNearby, fetchWikipediaSummary } from "@/lib/openData";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawTitle = searchParams.get("title")?.trim() ?? "";
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));

  if (rawTitle.length > 200) {
    return NextResponse.json({ error: "Title too long." }, { status: 400 });
  }

  if (rawTitle) {
    const summary = await fetchWikipediaSummary(rawTitle);
    if (summary) {
      return NextResponse.json(
        { summary },
        {
          headers: {
            "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        }
      );
    }
  }

  if (isValidLatLng(lat, lng)) {
    const nearby = await fetchWikipediaNearby(lat, lng, 350, 3);
    if (nearby.length > 0) {
      const summary = await fetchWikipediaSummary(nearby[0].title);
      if (summary) {
        return NextResponse.json(
          { summary, matchedTitle: nearby[0].title },
          {
            headers: {
              "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
            },
          }
        );
      }
    }
  }

  return NextResponse.json({ summary: null });
}
