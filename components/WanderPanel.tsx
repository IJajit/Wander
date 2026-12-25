"use client";

import { Compass, X } from "lucide-react";
import { formatDistance } from "@/lib/geo";
import { CATEGORY_META, type Place } from "@/lib/types";

interface WanderPanelProps {
  title: string;
  subtitle?: string;
  places: Place[];
  loading: boolean;
  hideCategoryBadge?: boolean;
  onClose: () => void;
  onSelectPlace: (place: Place) => void;
}

export function WanderPanel({
  title,
  subtitle,
  places,
  loading,
  hideCategoryBadge = false,
  onClose,
  onSelectPlace,
}: WanderPanelProps) {
  if (!loading && places.length === 0 && !subtitle) return null;

  return (
    <div className="fixed bottom-20 left-3 right-3 z-30 flex max-h-[50vh] flex-col overflow-hidden rounded-3xl border border-[#E7E0D6] bg-[#FAF7F2]/98 shadow-[0_14px_40px_rgba(31,28,24,0.18)] backdrop-blur md:bottom-auto md:left-4 md:right-auto md:top-[116px] md:max-h-[calc(100dvh-248px)] md:w-[330px]">
      <div className="flex items-center justify-between border-b border-[#E7E0D6] px-4 py-3">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 shrink-0 text-[#B85032]" />
          <span className="font-editorial text-base font-medium text-[#1F1C18]">
            {loading ? "Wandering this area…" : title}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close list"
          className="rounded-full p-1 text-[#6B645B] hover:bg-white hover:text-[#1F1C18]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="thin-scroll flex-1 space-y-2.5 overflow-y-auto p-3.5">
        {loading && (
          <p className="py-4 text-center text-xs text-[#6B645B]">
            Scanning this area…
          </p>
        )}

        {!loading && (
          <>
            {subtitle && (
              <p className="font-editorial text-sm italic leading-snug text-[#4A443C]">
                {subtitle}
              </p>
            )}
            {places.map((place) => {
              const meta = CATEGORY_META[place.category];
              return (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => onSelectPlace(place)}
                  className="w-full rounded-2xl border border-[#E7E0D6] bg-white p-3 text-left transition hover:border-[#B85032]"
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    {!hideCategoryBadge ? (
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                        style={{ color: meta.color, backgroundColor: meta.bg }}
                      >
                        {meta.label}
                      </span>
                    ) : (
                      <span className="text-[10px] font-medium text-[#9C9489]">
                        {place.neighborhood}
                      </span>
                    )}
                    <span className="text-[10px] text-[#6B645B]">
                      {formatDistance(place.distanceMeters)}
                    </span>
                  </div>
                  <div className="font-editorial text-[15px] font-medium text-[#1F1C18]">
                    {place.name}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[#6B645B]">
                    {place.shortBrief}
                  </p>
                </button>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}