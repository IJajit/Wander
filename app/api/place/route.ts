import { NextRequest, NextResponse } from "next/server";
import { isValidLatLng } from "@/lib/geo";
import { fetchWikipediaNearby, fetchWikipediaSummary } from "@/lib/openData";

const USER_AGENT = "WanderCulturalGuide/1.0 (https://github.com/IJajit/Wander)";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawTitle = searchParams.get("title")?.trim() ?? "";
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const isReverse = searchParams.get("reverse") === "1";

  if (rawTitle.length > 200) {
    return NextResponse.json({ error: "Title too long." }, { status: 400 });
  }

  // Exact place lookup when we already have a title — never fall back to a nearby neighborhood article
  if (rawTitle && !isReverse) {
    const summary = await fetchWikipediaSummary(rawTitle, isValidLatLng(lat, lng) ? { lat, lng, maxMeters: 6000 } : undefined);
    return NextResponse.json(
      { summary },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  }

  // Reverse lookup for a dropped pin: exact address/building right under the pin
  if (isValidLatLng(lat, lng)) {
    let exactName: string | null = null;
    let exactAddress: string | null = null;
    let exactArea: string | null = null;

    if (isReverse) {
      try {
        const rev = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
          {
            headers: { "User-Agent": USER_AGENT },
            next: { revalidate: 3600 },
          }
        );
        if (rev.ok) {
          const data = await rev.json();
          const addr = data?.address ?? {};
          const street = addr.road ?? addr.pedestrian ?? addr.square ?? addr.path ?? null;
          exactAddress = street
            ? [
                street,
                addr.house_number && !addr.house_number.includes("_")
                  ? addr.house_number
                  : null,
              ]
                .filter(Boolean)
                .join(" ")
            : null;
          exactArea =
            addr.quarter ??
            addr.neighbourhood ??
            addr.suburb ??
            addr.city_district ??
            addr.city ??
            null;
          exactName =
            data?.name?.trim() ||
            addr.amenity ||
            addr.building ||
            addr.historic ||
            addr.tourism ||
            exactAddress ||
            exactArea ||
            null;
        }
      } catch {
        // Ignore reverse lookup failure
      }
    }

    if (isReverse) {
      return NextResponse.json(
        {
          summary: null,
          matchedTitle: exactName,
          exact: { name: exactName, address: exactAddress, area: exactArea },
        },
        {
          headers: {
            "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        }
      );
    }

    // Only attach Wikipedia article if it's genuinely right at this exact point (<= 140 m)
    const nearby = await fetchWikipediaNearby(lat, lng, 140, 3);
    const closest = nearby[0];
    const summary = closest ? await fetchWikipediaSummary(closest.title) : null;

    return NextResponse.json(
      {
        summary,
        matchedTitle: closest?.title ?? exactName,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  }

  return NextResponse.json({ summary: null });
}