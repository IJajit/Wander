import { NextRequest, NextResponse } from "next/server";
import { haversineMeters, isValidLatLng } from "@/lib/geo";
import {
  callGemini,
  extractJsonObject,
  mergeWithCandidateCoords,
  type GeminiWanderPayload,
} from "@/lib/gemini";
import { fetchNearbyCombined, fetchWikipediaSummary } from "@/lib/openData";
import type { Place, WanderResult } from "@/lib/types";

export async function POST(req: NextRequest) {
  let body: { lat?: number; lng?: number; neighborhood?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const lat = Number(body.lat);
  const lng = Number(body.lng);
  const neighborhood = typeof body.neighborhood === "string" ? body.neighborhood.slice(0, 80) : "";

  if (!isValidLatLng(lat, lng)) {
    return NextResponse.json(
      { error: "Valid lat and lng are required." },
      { status: 400 }
    );
  }

  const { osmPlaces, wikiPlaces } = await fetchNearbyCombined(lat, lng, 750);

  const wikiSummaries = await Promise.all(
    wikiPlaces.slice(0, 4).map(async (w) => {
      const summary = await fetchWikipediaSummary(w.title);
      return { geo: w, summary };
    })
  );

  const wikiCandidates: Place[] = wikiSummaries.map(({ geo, summary }) => ({
    id: `wiki-${geo.pageid}`,
    name: geo.title,
    category: "history",
    neighborhood: neighborhood || "Around You",
    lat: geo.lat,
    lng: geo.lon,
    shortBrief:
      summary?.description ??
      (summary?.extract ? summary.extract.split(". ")[0] + "." : "Historic site nearby."),
    history:
      summary?.extract ??
      "Discovered via Wikipedia GeoSearch near your current coordinates.",
    culturalNote: "Live Wikipedia entry within walking distance of your current view.",
    source: "wikipedia",
    wikiTitle: geo.title,
    imageUrl: summary?.thumbnail,
    distanceMeters: haversineMeters(lat, lng, geo.lat, geo.lon),
  }));

  const combinedCandidates = [...wikiCandidates, ...osmPlaces.slice(0, 12)];

  const contextLines = [
    ...wikiSummaries.map(
      ({ geo, summary }) =>
        `- [Wiki] ${geo.title} (${geo.lat.toFixed(5)}, ${geo.lon.toFixed(5)}, ${Math.round(geo.dist)}m): ${summary?.extract?.slice(0, 260) ?? "Nearby landmark"}`
    ),
    ...osmPlaces
      .slice(0, 12)
      .map(
        (p) =>
          `- [OSM ${p.category}] ${p.name} (${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}, ${p.distanceMeters ?? "?"}m): ${p.shortBrief}`
      ),
  ].join("\n");

  const systemPrompt =
    "You are Wander, an understated, culturally observant travel writer (think classic print city guide, never TripAdvisor). Ground every place you suggest strictly in the provided open-data candidates. Never invent fake restaurants or addresses. Return strictly valid JSON only.";

  const userPrompt = `The traveler is standing at (${lat.toFixed(5)}, ${lng.toFixed(5)})${neighborhood ? ` near ${neighborhood}` : ""}.
Real nearby places from Wikipedia & OpenStreetMap:
${contextLines || "(Very few open-data pins returned — focus on what is known culturally about this exact neighborhood/coordinate.)"}

Return JSON with this exact shape:
{
  "areaSummary": "One evocative 1-2 sentence portrait of this immediate pocket of the city.",
  "discoveries": [
    {
      "name": "Exact name from candidates",
      "category": "history" | "food" | "art" | "aperitivo" | "hidden",
      "shortBrief": "Crisp 1-sentence editorial hook",
      "history": "2-3 sentences of authentic historical or cultural context",
      "culturalNote": "Practical local observation or what to notice on foot",
      "bestTime": "Short timing tip",
      "lat": number,
      "lng": number
    }
  ]
}
Pick 3 to 5 varied discoveries (mix history/hidden corners with food or aperitivo if available in the candidates).`;

  const rawAi = await callGemini(userPrompt, systemPrompt);
  if (rawAi) {
    const parsed = extractJsonObject<GeminiWanderPayload>(rawAi);
    if (parsed?.discoveries?.length) {
      const merged = mergeWithCandidateCoords(
        parsed.discoveries,
        combinedCandidates,
        { lat, lng }
      );
      const result: WanderResult = {
        center: { lat, lng },
        areaSummary:
          parsed.areaSummary ||
          "A pocket of layered architecture, everyday neighborhood rhythm, and unexpected stories.",
        mode: "gemini",
        discoveries: merged,
        generatedAt: new Date().toISOString(),
      };
      return NextResponse.json(result);
    }
  }

  // Deterministic, high-signal Open Data fallback (works with zero API key or quota limit)
  const fallbackDiscoveries: Place[] = [];
  const usedNames = new Set<string>();
  for (const item of [...wikiCandidates.slice(0, 3), ...osmPlaces]) {
    const key = item.name.toLowerCase();
    if (usedNames.has(key)) continue;
    usedNames.add(key);
    fallbackDiscoveries.push({ ...item, source: "wander" });
    if (fallbackDiscoveries.length >= 5) break;
  }

  const result: WanderResult = {
    center: { lat, lng },
    areaSummary:
      fallbackDiscoveries.length > 0
        ? `Found ${fallbackDiscoveries.length} live cultural and local stops within walking distance using OpenStreetMap & Wikipedia.`
        : "No open-data stops answered right now — try zooming out or tapping a nearby neighborhood pin.",
    mode: "open-data",
    discoveries: fallbackDiscoveries,
    generatedAt: new Date().toISOString(),
  };

  return NextResponse.json(result);
}

