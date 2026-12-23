import { NextRequest, NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini";
import { fetchWikipediaSummary } from "@/lib/openData";

export async function POST(req: NextRequest) {
  let body: {
    question?: string;
    placeName?: string;
    neighborhood?: string;
    context?: string;
    wikiTitle?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const question = typeof body.question === "string" ? body.question.trim().slice(0, 400) : "";
  const placeName = typeof body.placeName === "string" ? body.placeName.trim().slice(0, 120) : "";
  const neighborhood = typeof body.neighborhood === "string" ? body.neighborhood.trim().slice(0, 80) : "";
  const context = typeof body.context === "string" ? body.context.trim().slice(0, 1200) : "";
  const wikiTitle = typeof body.wikiTitle === "string" ? body.wikiTitle.trim().slice(0, 160) : "";

  if (!question || !placeName) {
    return NextResponse.json(
      { error: "question and placeName are required." },
      { status: 400 }
    );
  }

  const wiki = wikiTitle ? await fetchWikipediaSummary(wikiTitle) : await fetchWikipediaSummary(placeName);

  const systemPrompt =
    "You are Wander, a warm, knowledgeable local historian and cultural guide. Answer concisely (3-5 crisp sentences), avoid hype or star-rating clichés, and stay honest if you are unsure about live opening hours.";

  const prompt = `Place: ${placeName}${neighborhood ? ` (${neighborhood})` : ""}
Existing guide note: ${context || "None"}
Wikipedia fact snippet: ${wiki?.extract?.slice(0, 700) ?? "None available"}

Traveler's question: ${question}`;

  const answer = await callGemini(prompt, systemPrompt);
  if (answer) {
    return NextResponse.json({ answer, mode: "gemini" });
  }

  // Graceful open-data fallback
  if (wiki?.extract) {
    return NextResponse.json({
      answer: `${wiki.extract}\n\n(Live open-data note from Wikipedia — add a free GEMINI_API_KEY in Vercel to unlock conversational follow-ups.)`,
      mode: "open-data",
    });
  }

  return NextResponse.json({
    answer:
      context ||
      `I don't have a live Wikipedia entry for ${placeName} yet. Try searching the surrounding neighborhood or tapping Wander nearby.`,
    mode: "open-data",
  });
}
