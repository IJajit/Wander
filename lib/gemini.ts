import type { Place, PlaceCategory } from "./types";

const GEMINI_MODEL = "gemini-2.5-flash";

export function hasGeminiKey(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export async function callGemini(
  prompt: string,
  systemInstruction?: string
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const body: Record<string, unknown> = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 600,
      thinkingConfig: { thinkingBudget: 0 },
    },
  };

  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14000);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text ?? "")
        .join("") ?? "";
    return text.trim() || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function extractJsonObject<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as T;
    } catch {
      return null;
    }
  }
}

export interface GeminiWanderPayload {
  areaSummary: string;
  discoveries: Array<{
    name: string;
    category: PlaceCategory;
    shortBrief: string;
    history: string;
    culturalNote: string;
    bestTime?: string;
    lat?: number;
    lng?: number;
  }>;
}

export function sanitizeCategory(input: unknown): PlaceCategory {
  const valid: PlaceCategory[] = ["history", "food", "art", "museums", "parks", "aperitivo", "hidden"];
  return valid.includes(input as PlaceCategory)
    ? (input as PlaceCategory)
    : "hidden";
}

export function mergeWithCandidateCoords(
  items: GeminiWanderPayload["discoveries"],
  candidates: Place[],
  fallbackCenter: { lat: number; lng: number }
): Place[] {
  return items.slice(0, 5).map((item, idx) => {
    const match = candidates.find(
      (c) =>
        c.name.toLowerCase() === item.name.toLowerCase() ||
        c.name.toLowerCase().includes(item.name.toLowerCase()) ||
        item.name.toLowerCase().includes(c.name.toLowerCase())
    );
    const lat =
      match?.lat ??
      (typeof item.lat === "number" && Math.abs(item.lat - fallbackCenter.lat) < 0.05
        ? item.lat
        : fallbackCenter.lat + (idx - 2) * 0.0007);
    const lng =
      match?.lng ??
      (typeof item.lng === "number" && Math.abs(item.lng - fallbackCenter.lng) < 0.05
        ? item.lng
        : fallbackCenter.lng + ((idx % 2 === 0 ? 1 : -1) * 0.0009));

    return {
      id: `wander-${Date.now()}-${idx}`,
      name: item.name,
      category: sanitizeCategory(item.category),
      neighborhood: match?.neighborhood ?? "Around You",
      lat,
      lng,
      shortBrief: item.shortBrief,
      history: item.history,
      culturalNote: item.culturalNote,
      address: match?.address,
      hours: match?.hours,
      website: match?.website,
      bestTime: item.bestTime,
      wikiTitle: match?.wikiTitle,
      source: "wander",
      distanceMeters: match?.distanceMeters,
    };
  });
}
