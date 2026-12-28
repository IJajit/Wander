import { NextRequest, NextResponse } from "next/server";
import { haversineMeters, isValidLatLng } from "@/lib/geo";
import { callGemini } from "@/lib/gemini";
import { fetchWikipediaNearby, fetchWikipediaSummary } from "@/lib/openData";

const USER_AGENT = "WanderCulturalGuide/1.0 (https://github.com/IJajit/Wander)";
const STORY_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_STORY_CACHE_ENTRIES = 1000;
function setStoryCache(
  key: string,
  val: { text: string; title?: string; area?: string; mode: "gemini" | "wikipedia"; expiresAt: number }
) {
  if (storyCache.size >= MAX_STORY_CACHE_ENTRIES) {
    const oldest = storyCache.keys().next().value;
    if (oldest) storyCache.delete(oldest);
  }
  storyCache.set(key, val);
}

const storyCache = new Map<
  string,
  { text: string; title?: string; area?: string; mode: "gemini" | "wikipedia"; expiresAt: number }
>();

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const title = searchParams.get("title")?.trim().slice(0, 160) ?? "";
  const area = searchParams.get("area")?.trim().slice(0, 80) ?? "Milan";
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const isSpot = searchParams.get("mode") === "spot" && isValidLatLng(lat, lng);

  if (isSpot) {
    const cacheKey = `spot3:${lat.toFixed(4)}|${lng.toFixed(4)}`;
    const cached = storyCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return NextResponse.json(
        { story: cached.text, title: cached.title, area: cached.area, mode: cached.mode },
        {
          headers: {
            "Cache-Control": "public, s-maxage=604800, stale-while-revalidate=2592000",
          },
        }
      );
    }

    let spotName = "";
    let spotArea = area;
    try {
      const rev = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        { headers: { "User-Agent": USER_AGENT }, next: { revalidate: 3600 } }
      );
      if (rev.ok) {
        const data = await rev.json();
        const addr = data?.address ?? {};
        spotArea =
          addr.quarter ?? addr.neighbourhood ?? addr.suburb ?? addr.city_district ?? addr.city ?? area;
        spotName =
          data?.name?.trim() ||
          addr.pedestrian ||
          addr.square ||
          addr.road ||
          spotArea;
      }
    } catch {
      // Fall through cleanly
    }

    // First look up the exact street/building itself; only include nearby Wikipedia spots within 90m
    const exactSummary = spotName ? await fetchWikipediaSummary(spotName, { lat, lng, maxMeters: 2500 }) : null;
    const nearby = await fetchWikipediaNearby(lat, lng, 90, 3);
    const nearbyWithDist = nearby
      .filter((n) => !exactSummary || n.title.toLowerCase() !== exactSummary.title.toLowerCase())
      .map((n) => ({ ...n, dist: haversineMeters(lat, lng, n.lat, n.lon) }))
      .filter((n) => n.dist <= 90)
      .slice(0, 2);

    const nearbySummaries = await Promise.all(
      nearbyWithDist.map(async (n) => {
        const s = await fetchWikipediaSummary(n.title, { lat, lng, maxMeters: 2500 });
        return s?.extract ? { ...s, dist: n.dist } : null;
      })
    );
    const validSummaries = [
      ...(exactSummary?.extract ? [{ ...exactSummary, dist: 0 }] : []),
      ...nearbySummaries.filter((s): s is NonNullable<typeof s> => Boolean(s)),
    ];

    const facts = validSummaries
      .map((s) =>
        s.dist === 0
          ? `[EXACT SPOT — ${s.title}]: ${s.extract.slice(0, 650)}`
          : `[${s.dist} m away — ${s.title}]: ${s.extract.slice(0, 400)}`
      )
      .join("\n\n");

    const systemPrompt =
      "You are Wander, a strictly grounded local historian speaking to a traveler standing at an exact street pin. Tell a vivid, detailed 5-6 sentence story (two short paragraphs separated by a blank line) strictly about THIS exact spot (the street, its namesake, or the building right under the pin). Rules: 1) Never pretend another building is right here or describe its facade/ironwork as visible unless it is marked [EXACT SPOT] or under 40 m away. 2) If a fact is 40-90 m away, at most mention it once briefly as around the corner or further down the block — do NOT make the story about it. 3) If no exact Wikipedia context exists, focus honestly on the street/quarter name and its history without inventing visual details, fake dates, or legends. No hype words, no bullet points.";

    const userPrompt = `Exact spot: ${spotName || "this corner"} in ${spotArea} (${lat.toFixed(5)}, ${lng.toFixed(5)})
Verified facts with exact distance from the pin:
${facts || "(No Wikipedia article within 90 m — focus strictly on this street/quarter and avoid describing unseen nearby buildings.)"}

Tell the story of standing at this exact spot:`;

    const aiStory = await callGemini(userPrompt, systemPrompt);
    const resolvedTitle = spotName || validSummaries[0]?.title || spotArea;

    if (aiStory) {
      const clean = aiStory.trim();
      setStoryCache(cacheKey, {
        text: clean,
        title: resolvedTitle,
        area: spotArea,
        mode: "gemini",
        expiresAt: Date.now() + STORY_CACHE_TTL_MS,
      });
      return NextResponse.json(
        { story: clean, title: resolvedTitle, area: spotArea, mode: "gemini" },
        {
          headers: {
            "Cache-Control": "public, s-maxage=604800, stale-while-revalidate=2592000",
          },
        }
      );
    }

    const fallbackText =
      validSummaries[0]?.extract ??
      `Standing near ${resolvedTitle} in ${spotArea}.`;
    return NextResponse.json({
      story: fallbackText,
      title: resolvedTitle,
      area: spotArea,
      mode: "wikipedia",
    });
  }

  if (!title) {
    return NextResponse.json({ error: "title or lat/lng required" }, { status: 400 });
  }

  const contextText = searchParams.get("context")?.trim().slice(0, 1400) ?? "";
  const cacheKey = `v4:${title.toLowerCase()}|${area.toLowerCase()}`;
  const cached = storyCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(
      { story: cached.text, mode: cached.mode },
      {
        headers: {
          "Cache-Control": "public, s-maxage=604800, stale-while-revalidate=2592000",
        },
      }
    );
  }

  const wiki = await fetchWikipediaSummary(title, isValidLatLng(lat, lng) ? { lat, lng, maxMeters: 6000 } : undefined);
  const referenceFacts = wiki?.extract || contextText;

  const systemPrompt = referenceFacts
    ? "You are Wander, a warm, sharply observant local historian walking beside a curious traveler. Turn the provided factual summary into a rich, memorable 6-8 sentence story told in two short paragraphs separated by a blank line. Paragraph 1: open with the most vivid human detail, rivalry, accident, architectural secret, or turning point so the traveler feels they are really there. Paragraph 2: unpack the historical arc, craftsmanship, or lasting legacy that makes this place worth lingering in and remembering. Stay strictly truthful to the facts provided — never invent dates, names, or legends. No hype words, no bullet points, no markdown asterisks, no quotes around the whole response."
    : "You are Wander, a warm, sharply observant local historian walking beside a curious traveler in Milan. Tell a grounded, memorable 5-6 sentence story in two short paragraphs separated by a blank line about this exact Milan building or place and the historic quarter around it. Only state architectural or historical facts you know with high confidence — never invent fake dates, names, or legends. If details about this specific building are limited, weave in the authentic history of its street and neighborhood honestly. No hype words, no bullet points, no markdown asterisks, no quotes around the whole response.";

  const userPrompt = `Place: ${wiki?.title ?? title} (${area})
Factual reference:
${referenceFacts ? referenceFacts.slice(0, 2400) : `(No Wikipedia article found — focus accurately on ${title} in ${area}, Milan${isValidLatLng(lat, lng) ? ` at ${lat.toFixed(5)}, ${lng.toFixed(5)}` : ""}.)`}

Write the memorable story now:`;

  const aiStory = await callGemini(userPrompt, systemPrompt);
  if (aiStory) {
    const clean = aiStory.trim();
    setStoryCache(cacheKey, {
      text: clean,
      mode: "gemini",
      expiresAt: Date.now() + STORY_CACHE_TTL_MS,
    });
    return NextResponse.json(
      { story: clean, mode: "gemini" },
      {
        headers: {
          "Cache-Control": "public, s-maxage=604800, stale-while-revalidate=2592000",
        },
      }
    );
  }

  if (referenceFacts) {
    setStoryCache(cacheKey, {
      text: referenceFacts,
      mode: "wikipedia",
      expiresAt: Date.now() + 60 * 60 * 1000,
    });
    return NextResponse.json({ story: referenceFacts, mode: "wikipedia" });
  }
  return NextResponse.json({ story: null, mode: "none" });
}