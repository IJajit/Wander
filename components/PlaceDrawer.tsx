"use client";

import { useEffect, useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Search,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import type { Place } from "@/lib/types";

const clientStoryCache = new Map<string, string>();

interface PlaceDrawerProps {
  place: Place | null;
  userLocation: { lat: number; lng: number } | null;
  isSaved: boolean;
  savedNote: string;
  onClose: () => void;
  onToggleSave: (place: Place) => void;
  onSaveNote: (place: Place, note: string) => void;
}

function isPlaceholderHistory(text: string): boolean {
  const t = text.trim().toLowerCase();
  return (
    !t ||
    t.startsWith("openstreetmap live entry") ||
    t.startsWith("fetching live wikipedia context") ||
    t.startsWith("we're checking wikipedia geosearch")
  );
}


function isGenericLocalTip(text?: string): boolean {
  if (!text) return true;
  const t = text.trim().toLowerCase();
  return (
    !t ||
    t.startsWith("discovered live via") ||
    t.startsWith("your explorer pin is active") ||
    t.startsWith("located in ") ||
    t.startsWith("click the location link") ||
    t.startsWith("tip: press wander")
  );
}
function buildGoogleMapsDirectionsUrl(
  place: Place,
  userLocation: { lat: number; lng: number } | null
): string {
  const params = new URLSearchParams({
    api: "1",
    destination: `${place.lat},${place.lng}`,
    travelmode: "walking",
  });
  if (userLocation) {
    params.set("origin", `${userLocation.lat},${userLocation.lng}`);
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function PlaceDrawer({
  place,
  userLocation,
  isSaved,
  savedNote,
  onClose,
  onToggleSave,
  onSaveNote,
}: PlaceDrawerProps) {
  const [note, setNote] = useState(savedNote);
  const [noteSavedFlash, setNoteSavedFlash] = useState(false);
  const [wikiExtra, setWikiExtra] = useState<{
    title?: string;
    address?: string;
    area?: string;
    extract: string;
    description?: string;
    thumbnail?: string;
    contentUrl?: string;
  } | null>(null);
  const [loadingWiki, setLoadingWiki] = useState(false);
  const [aiStory, setAiStory] = useState<string | null>(null);
  const [loadingStory, setLoadingStory] = useState(false);
  const [question, setQuestion] = useState("");
  const [guideAnswer, setGuideAnswer] = useState<{
    text: string;
    mode: "gemini" | "open-data";
  } | null>(null);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    setNote(savedNote);
    setNoteSavedFlash(false);
    setGuideAnswer(null);
    setQuestion("");
    setWikiExtra(null);
    setLoadingWiki(false);
    setAiStory(null);
    setLoadingStory(false);
  }, [place?.id, savedNote]);

  useEffect(() => {
    if (!place) return;
    if (place.id.startsWith("story-spot-")) return;
    if (!place.wikiTitle && place.source === "curated") return;

    const controller = new AbortController();
    const params = new URLSearchParams({
      lat: String(place.lat),
      lng: String(place.lng),
    });
    if (place.wikiTitle) params.set("title", place.wikiTitle);
    if (place.id.startsWith("pin-")) params.set("reverse", "1");

    const fetchStory = (storyTitle: string, areaName: string) => {
      const sKey = `${storyTitle.toLowerCase()}|${areaName.toLowerCase()}`;
      const cachedStory = clientStoryCache.get(sKey);
      if (cachedStory) {
        setAiStory(cachedStory);
        setLoadingStory(false);
        return;
      }
      setLoadingStory(true);
      fetch(
        `/api/story?title=${encodeURIComponent(storyTitle)}&area=${encodeURIComponent(areaName)}`,
        { signal: controller.signal }
      )
        .then((sr) => (sr.ok ? sr.json() : null))
        .then((sd) => {
          if (sd?.story && sd.mode === "gemini") {
            clientStoryCache.set(sKey, sd.story);
            setAiStory(sd.story);
          }
        })
        .catch(() => {})
        .finally(() => setLoadingStory(false));
    };

    // Start story fetch in parallel when wikiTitle is known so cards never flash old text first
    if (place.wikiTitle && !place.id.startsWith("pin-")) {
      fetchStory(place.wikiTitle, place.neighborhood);
    }

    setLoadingWiki(true);
    fetch(`/api/place?${params.toString()}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.summary?.extract || data?.exact) {
          const resolvedTitle = data.exact?.name ?? data.matchedTitle ?? data.summary?.title;
          const resolvedArea = data.exact?.area ?? place.neighborhood;
          setWikiExtra({
            title: resolvedTitle,
            address: data.exact?.address ?? undefined,
            area: data.exact?.area ?? undefined,
            extract: data.summary?.extract ?? "",
            description: data.summary?.description,
            thumbnail: data.summary?.thumbnail,
            contentUrl: data.summary?.contentUrl,
          });

          if (!place.wikiTitle && data.summary?.extract && !place.id.startsWith("pin-")) {
            fetchStory(resolvedTitle ?? place.name, resolvedArea);
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoadingWiki(false));

    return () => controller.abort();
  }, [place]);

  if (!place) return null;

  const isDroppedPin = place.id.startsWith("pin-");
  const displayTitle = isDroppedPin ? (wikiExtra?.title ?? (loadingWiki ? "Locating this spot…" : (wikiExtra?.address ?? place.neighborhood))) : place.name;
  const heroImage = place.imageUrl ?? wikiExtra?.thumbnail;
  const mapsUrl = buildGoogleMapsDirectionsUrl(place, userLocation);
  const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(`${displayTitle} Milan`)}`;

  const hasRealHistory = !isPlaceholderHistory(place.history) || Boolean(aiStory) || Boolean(wikiExtra?.extract) || loadingWiki || loadingStory;
  const awaitingStory =
    !aiStory &&
    (loadingStory || (Boolean(place.wikiTitle) && !isDroppedPin && loadingWiki));
  const displayHistory = aiStory
    ? aiStory
    : awaitingStory
    ? "Writing the story…"
    : isPlaceholderHistory(place.history) && wikiExtra?.extract
    ? wikiExtra.extract
    : isPlaceholderHistory(place.history) && loadingWiki
    ? "Writing the story…"
    : isPlaceholderHistory(place.history)
    ? `${displayTitle} Use Explore below to explore more about this spot.`
    : place.history;

  const locationLabel = wikiExtra?.address ??
    place.address ?? `${place.lat.toFixed(5)}, ${place.lng.toFixed(5)}`;

  async function handleAskGuide(e: React.FormEvent) {
    e.preventDefault();
    if (!place || !question.trim() || asking) return;
    setAsking(true);
    try {
      const res = await fetch("/api/guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.trim(),
          placeName: place.name,
          neighborhood: place.neighborhood,
          context: displayHistory,
          wikiTitle: place.wikiTitle,
        }),
      });
      const data = await res.json();
      setGuideAnswer({
        text: data.answer ?? "No answer returned right now.",
        mode: data.mode === "gemini" ? "gemini" : "open-data",
      });
    } catch {
      setGuideAnswer({
        text: "Couldn't reach the guide service right now. Try again in a moment.",
        mode: "open-data",
      });
    } finally {
      setAsking(false);
    }
  }

  return (
    <aside
      aria-label={`Details for ${displayTitle}`}
      className="fixed bottom-0 left-0 right-0 z-40 flex max-h-[76vh] flex-col overflow-hidden rounded-t-3xl border border-[#E7E0D6] bg-[#FAF7F2] shadow-[0_-12px_40px_rgba(31,28,24,0.18)] md:bottom-5 md:left-4 md:right-auto md:top-[116px] md:max-h-none md:w-[375px] md:rounded-3xl"
    >
      {/* Mobile drag bar */}
      <div className="flex justify-center pt-2.5 md:hidden">
        <div className="h-1 w-10 rounded-full bg-[#D6CCC0]" />
      </div>

      {/* Minimal Header: Title, Area, Clickable Google Maps Location, Best Time */}
      <div className="border-b border-[#E7E0D6] px-5 pb-3.5 pt-3.5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-editorial text-[24px] font-medium leading-tight text-[#1F1C18]">
            {displayTitle}
          </h2>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleSave(place)}
              aria-label={isSaved ? "Remove from journal" : "Save to journal"}
              className={`rounded-full border p-2 transition ${
                isSaved
                  ? "border-[#B85032] bg-[#B85032] text-white"
                  : "border-[#E7E0D6] bg-white text-[#1F1C18] hover:border-[#B85032]"
              }`}
            >
              {isSaved ? (
                <BookmarkCheck className="h-4 w-4" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="rounded-full border border-[#E7E0D6] bg-white p-2 text-[#6B645B] hover:text-[#1F1C18]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Area name */}
        <p className="mt-1 text-xs font-medium text-[#6B645B]">
          {wikiExtra?.area ?? place.neighborhood}
        </p>

        {/* Clickable Location -> Google Maps directions + Street View */}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-[#B85032] hover:underline"
            title="Open walking directions in Google Maps"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{locationLabel}</span>
            <Navigation className="h-3 w-3 shrink-0" />
          </a>
        </div>

        {/* Best time / Hours */}
        {(place.hours || place.bestTime) && (
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#6B645B]">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span>{place.hours ?? `Best time: ${place.bestTime}`}</span>
          </div>
        )}

        {/* Quick Search button */}
        <a
          href={searchUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#E7E0D6] bg-white px-3 py-1 text-xs font-medium text-[#1F1C18] transition hover:border-[#B85032] hover:text-[#B85032]"
        >
          <Search className="h-3.5 w-3.5" />
          Search
        </a>
      </div>

      {/* Scrollable Body with thin elegant scrollbar */}
      <div className="thin-scroll flex-1 space-y-3.5 overflow-y-auto px-5 py-4">
        {heroImage && (
          <img
            src={heroImage}
            alt={displayTitle}
            className="h-44 w-full shrink-0 rounded-2xl border border-[#E7E0D6] object-cover"
          />
        )}

        {/* Story & History (only shown when real info exists) */}
        {hasRealHistory && (
        <section className="rounded-2xl border border-[#E7E0D6] bg-white p-4">
          <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.09em] text-[#6B645B]">
            Story & History
          </h3>
          <p className="text-sm leading-relaxed text-[#2D2923]">
            {displayHistory}
          </p>
          {wikiExtra?.contentUrl && (
            <a
              href={wikiExtra.contentUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-[#B85032] hover:underline"
            >
              Wikipedia
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </section>
        )}

        {/* Local Tip */}
        {!isGenericLocalTip(place.culturalNote) && (
          <section className="rounded-2xl border border-[#E7E0D6] bg-[#F4EEE4] px-4 py-3">
            <h3 className="mb-1 text-[10px] font-semibold uppercase tracking-[0.09em] text-[#6B645B]">
              Local Tip
            </h3>
            <p className="text-xs leading-relaxed text-[#1F1C18]">
              {place.culturalNote}
            </p>
          </section>
        )}

        {/* Website link if present */}
        {place.website && (
          <a
            href={place.website}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-1 text-xs font-medium text-[#B85032] hover:underline"
          >
            Official website
            <ExternalLink className="h-3 w-3" />
          </a>
        )}

        {/* Explore (only shown when real info exists) */}
        {hasRealHistory && (
        <section className="rounded-2xl border border-[#E7E0D6] bg-white p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.09em] text-[#6B645B]">
            <Sparkles className="h-3.5 w-3.5 text-[#B85032]" />
            Explore
          </div>
          <form onSubmit={handleAskGuide} className="flex gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask anything about this place…"
              className="w-full rounded-xl border border-[#E7E0D6] bg-[#FAF7F2] px-3 py-2 text-xs text-[#1F1C18] placeholder:text-[#9C9489] focus:border-[#B85032] focus:outline-none"
            />
            <button
              type="submit"
              disabled={asking || !question.trim()}
              aria-label="Send question"
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#1F1C18] px-3 text-white transition hover:bg-[#3A342C] disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
          {asking && (
            <p className="mt-2 text-xs text-[#6B645B]">Thinking…</p>
          )}
          {guideAnswer && (
            <div className="mt-2.5 rounded-xl bg-[#FAF7F2] p-3 text-xs leading-relaxed text-[#1F1C18]">
              <p className="whitespace-pre-line">{guideAnswer.text}</p>
            </div>
          )}
        </section>
        )}

        {/* Personal Field Note */}
        <section className="rounded-2xl border border-[#E7E0D6] bg-white p-3.5">
          <div className="mb-1.5 flex items-center justify-between">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.09em] text-[#6B645B]">
              Personal Note
            </h3>
            {noteSavedFlash && (
              <span className="text-[11px] font-medium text-[#2F6F4E]">
                Saved
              </span>
            )}
          </div>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Write a note or save to your journal…"
            className="w-full resize-none rounded-xl border border-[#E7E0D6] bg-[#FAF7F2] p-2.5 text-xs text-[#1F1C18] placeholder:text-[#9C9489] focus:border-[#B85032] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              onSaveNote(place, note);
              setNoteSavedFlash(true);
              setTimeout(() => setNoteSavedFlash(false), 2000);
            }}
            className="mt-2 w-full rounded-xl bg-[#B85032] py-2 text-xs font-semibold text-white transition hover:bg-[#9D4126]"
          >
            Save to Journal
          </button>
        </section>
      </div>
    </aside>
  );
}