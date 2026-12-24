"use client";

import {
  Bookmark,
  BookmarkCheck,
  MapPin,
  Navigation,
  RefreshCw,
  Sunset,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import type { SavedItinerary } from "@/lib/itinerary";
import { CATEGORY_META, type Place } from "@/lib/types";

interface ItineraryDrawerProps {
  open: boolean;
  itinerary: SavedItinerary | null;
  isSaved: boolean;
  includeFood: boolean;
  userLocation: { lat: number; lng: number } | null;
  onClose: () => void;
  onToggleFood: () => void;
  onShuffle: () => void;
  onSave: () => void;
  onClearSaved: () => void;
  onSelectPlace: (place: Place) => void;
}

function buildDirectionsUrl(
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

export function ItineraryDrawer({
  open,
  itinerary,
  isSaved,
  includeFood,
  userLocation,
  onClose,
  onToggleFood,
  onShuffle,
  onSave,
  onClearSaved,
  onSelectPlace,
}: ItineraryDrawerProps) {
  if (!open || !itinerary) return null;

  return (
    <aside
      aria-label="Your day itinerary"
      className="fixed bottom-0 left-0 right-0 z-40 flex max-h-[76vh] flex-col overflow-hidden rounded-t-3xl border border-[#E7E0D6] bg-[#FAF7F2] shadow-[0_-12px_40px_rgba(31,28,24,0.2)] md:bottom-5 md:left-auto md:right-4 md:top-[116px] md:max-h-none md:w-[375px] md:rounded-3xl"
    >
      {/* Mobile drag bar */}
      <div className="flex justify-center pt-2.5 md:hidden">
        <div className="h-1 w-10 rounded-full bg-[#D6CCC0]" />
      </div>

      {/* Header */}
      <div className="border-b border-[#E7E0D6] px-5 pb-3 pt-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-editorial text-2xl font-medium leading-tight text-[#1F1C18]">
              Today&apos;s Itinerary
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#6B645B]">
              <span>{itinerary.dateLabel}</span>
              <span>·</span>
              <Sunset className="h-3.5 w-3.5 text-[#9C6B1F]" />
              <span>Sunset {itinerary.sunsetLabel}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close itinerary"
            className="rounded-full border border-[#E7E0D6] bg-white p-2 text-[#6B645B] hover:text-[#1F1C18]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Food toggle + Shuffle + Save */}
        <div className="mt-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleFood}
            className={`flex shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              includeFood
                ? "border-[#2F6F4E] bg-[#2F6F4E] text-white"
                : "border-[#E7E0D6] bg-white text-[#6B645B] hover:border-[#2F6F4E]"
            }`}
            title={includeFood ? "Hide food stops" : "Include food stops"}
          >
            <UtensilsCrossed className="h-3.5 w-3.5" />
            {includeFood ? "Food" : "No food"}
          </button>
          <button
            type="button"
            onClick={onShuffle}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E7E0D6] bg-white py-2 text-xs font-semibold text-[#1F1C18] transition hover:border-[#B85032]"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#B85032]" />
            Shuffle
          </button>
          <button
            type="button"
            onClick={onSave}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
              isSaved
                ? "bg-[#2F6F4E] text-white"
                : "bg-[#B85032] text-white hover:bg-[#9D4126]"
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="h-3.5 w-3.5" />
                Saved
              </>
            ) : (
              <>
                <Bookmark className="h-3.5 w-3.5" />
                Save
              </>
            )}
          </button>
          {isSaved && (
            <button
              type="button"
              onClick={onClearSaved}
              aria-label="Clear saved itinerary"
              title="Clear saved itinerary"
              className="rounded-xl border border-[#E7E0D6] bg-white p-2 text-[#6B645B] hover:border-[#B85032] hover:text-[#B85032]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable stops */}
      <div className="thin-scroll flex-1 space-y-2.5 overflow-y-auto px-4 py-3.5">
        <p className="rounded-2xl border border-[#E7E0D6] bg-[#F4EEE4] px-3.5 py-2.5 text-xs leading-relaxed text-[#4A443C]">
          {itinerary.dayNote}
        </p>

        {itinerary.stops.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D6CCC0] bg-white px-4 py-8 text-center text-xs text-[#6B645B]">
            Every nearby place is already in your Journal! Clear a spot or pan
            to another neighborhood to generate a new day.
          </div>
        ) : (
          itinerary.stops.map((stop) => {
            const meta = CATEGORY_META[stop.place.category];
            const dirUrl = buildDirectionsUrl(stop.place, userLocation);
            return (
              <div
                key={`${stop.order}-${stop.place.id}`}
                className="rounded-2xl border border-[#E7E0D6] bg-white p-3.5 transition hover:border-[#B85032]"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                    style={{ backgroundColor: meta.color }}
                  >
                    {stop.order}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6B645B]">
                        {stop.slotLabel} · {stop.timeLabel}
                      </span>
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: meta.color }}
                        title={meta.label}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectPlace(stop.place)}
                      className="mt-0.5 block w-full text-left font-editorial text-[17px] font-medium leading-snug text-[#1F1C18] hover:text-[#B85032]"
                    >
                      {stop.place.name}
                    </button>
                    <div className="mt-1.5 flex items-end justify-between gap-2.5">
                      <p className="min-w-0 flex-1 text-xs leading-relaxed text-[#6B645B]">
                        {stop.place.shortBrief}
                      </p>
                      <a
                        href={dirUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#E7E0D6] bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-medium text-[#B85032] hover:border-[#B85032]"
                      >
                        <MapPin className="h-3 w-3" />
                        Maps
                        <Navigation className="h-2.5 w-2.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}