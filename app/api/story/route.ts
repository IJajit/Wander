import { NextRequest, NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini";
import { fetchWikipediaSummary } from "@/lib/openData";

const STORY_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const storyCache = new Map<string, { text: string; mode: "gemini" | "wikipedia"; expiresAt: number }>();

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const title = searchParams.get("title")?.trim().slice(0, 160) ?? "";
  const area = searchParams.get("area")?.trim().slice(0, 80) ?? "Milan";

  if (!title) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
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

  // Graceful fallback when GEMINI_API_KEY isn't set or rate-limited
  storyCache.set(cacheKey, {
    text: wiki.extract,
    mode: "wikipedia",
    expiresAt: Date.now() + 60 * 60 * 1000, // retry Gemini in 1h
  });
  return NextResponse.json({ story: wiki.extract, mode: "wikipedia" });
}