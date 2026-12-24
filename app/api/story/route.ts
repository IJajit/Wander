import { NextRequest, NextResponse } from "next/server";
import { isValidLatLng } from "@/lib/geo";
import { callGemini } from "@/lib/gemini";
import { fetchWikipediaNearby, fetchWikipediaSummary } from "@/lib/openData";

const USER_AGENT = "WanderCulturalGuide/1.0 (https://github.com/IJajit/Wander)";
const STORY_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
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
    const cacheKey = `spot:${lat.toFixed(4)}|${lng.toFixed(4)}`;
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

    const nearby = await fetchWikipediaNearby(lat, lng, 450, 4);
    const summaries = await Promise.all(
      nearby.slice(0, 2).map((n) => fetchWikipediaSummary(n.title))
    );
    const validSummaries = summaries.filter(
      (s): s is NonNullable<typeof s> => Boolean(s?.extract)
    );

    const facts = validSummaries
      .map((s) => `${s.title}: ${s.extract.slice(0, 550)}`)
      .join("\n\n");

    const systemPrompt =
      "You are Wander, a poetic yet grounded local historian walking beside a traveler who just dropped a pin on a street corner. Tell one vivid, memorable 4-5 sentence story about standing right here — connecting the street, what once stood here, and a real human detail or architectural quirk to notice on foot. Stay strictly faithful to the provided facts; never invent fake dates, names, or legends. No hype words, no bullet points.";

    const userPrompt = `Exact spot: ${spotName || "this corner"} in ${spotArea} (${lat.toFixed(5)}, ${lng.toFixed(5)})
Nearby verified historical context:
${facts || "(No Wikipedia article within 450m — focus gently on the character of this neighborhood and street.)"}

Tell the story of standing right here:`;

    const aiStory = await callGemini(userPrompt, systemPrompt);
    const resolvedTitle = spotName || validSummaries[0]?.title || spotArea;

    if (aiStory) {
      const clean = aiStory.trim();
      storyCache.set(cacheKey, {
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

  const cacheKey = `${title.toLowerCase()}|${area.toLowerCase()}`;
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

  const wiki = await fetchWikipediaSummary(title);
  if (!wiki?.extract) {
    return NextResponse.json({ story: null, mode: "none" });
  }

  const systemPrompt =
    "You are Wander, a warm, sharply observant local historian walking beside a curious traveler. Turn the provided factual summary into a memorable 3-4 sentence story. Lead with the most vivid human detail, rivalry, accident, architectural secret, or turning point so the traveler remembers this place forever. Stay strictly truthful to the facts provided — never invent dates, names, or legends. No hype words, no bullet points, no quotes around the whole response.";

  const userPrompt = `Place: ${wiki.title} (${area})
Factual reference:
${wiki.extract.slice(0, 1400)}

Write the memorable story now:`;

  const aiStory = await callGemini(userPrompt, systemPrompt);
  if (aiStory) {
    const clean = aiStory.trim();
    storyCache.set(cacheKey, {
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

  storyCache.set(cacheKey, {
    text: wiki.extract,
    mode: "wikipedia",
    expiresAt: Date.now() + 60 * 60 * 1000,
  });
  return NextResponse.json({ story: wiki.extract, mode: "wikipedia" });
}