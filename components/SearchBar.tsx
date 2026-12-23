"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MapPin, Search, X } from "lucide-react";
import type { Place, SearchSuggestion } from "@/lib/types";

interface SearchBarProps {
  curatedPlaces: Place[];
  onPickSuggestion: (suggestion: SearchSuggestion) => void;
}

export function SearchBar({ curatedPlaces, onPickSuggestion }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [remote, setRemote] = useState<SearchSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const curatedMatches = useMemo<SearchSuggestion[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return curatedPlaces
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.neighborhood.toLowerCase().includes(q) ||
          p.shortBrief.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((p) => ({
        id: `curated-${p.id}`,
        title: p.name,
        subtitle: `${p.neighborhood} · Curated guide`,
        lat: p.lat,
        lng: p.lng,
        source: "curated",
        place: p,
      }));
  }, [query, curatedPlaces]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 3) {
      setRemote([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=45.4642&lon=9.19&limit=5`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const data = await res.json();
        const features = data?.features ?? [];
        const mapped: SearchSuggestion[] = features.map(
          (
            f: {
              geometry?: { coordinates?: [number, number] };
              properties?: {
                osm_id?: number;
                name?: string;
                street?: string;
                city?: string;
                district?: string;
                country?: string;
              };
            },
            idx: number
          ) => {
            const props = f.properties ?? {};
            const [lng = 9.19, lat = 45.4642] = f.geometry?.coordinates ?? [];
            const title = props.name ?? props.street ?? q;
            const subtitle = [props.district, props.city, props.country]
              .filter(Boolean)
              .join(", ");
            return {
              id: `photon-${props.osm_id ?? idx}`,
              title,
              subtitle: subtitle || "OpenStreetMap place",
              lat,
              lng,
              source: "photon" as const,
            };
          }
        );
        setRemote(mapped);
      } catch {
        // Ignore aborted requests
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const suggestions = [...curatedMatches, ...remote].slice(0, 7);

  return (
    <div ref={wrapperRef} className="relative w-full max-w-md">
      <div className="flex items-center gap-2 rounded-full border border-[#E7E0D6] bg-white/95 px-3.5 py-2 shadow-[0_6px_24px_rgba(31,28,24,0.1)] backdrop-blur">
        <Search className="h-4 w-4 shrink-0 text-[#6B645B]" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Search Milan streets, piazzas, cafes…"
          className="w-full bg-transparent text-sm text-[#1F1C18] placeholder:text-[#9C9489] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setRemote([]);
            }}
            aria-label="Clear search"
            className="rounded-full p-0.5 text-[#6B645B] hover:bg-[#FAF7F2] hover:text-[#1F1C18]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && (suggestions.length > 0 || loading) && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-[#E7E0D6] bg-white/98 shadow-[0_12px_36px_rgba(31,28,24,0.14)] backdrop-blur">
          {suggestions.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                onPickSuggestion(s);
                setQuery(s.title);
                setOpen(false);
              }}
              className="flex w-full items-start gap-2.5 border-b border-[#F2ECE3] px-3.5 py-2.5 text-left last:border-b-0 hover:bg-[#FAF7F2]"
            >
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0"
                style={{
                  color: s.source === "curated" ? "#B85032" : "#6B645B",
                }}
              />
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-[#1F1C18]">
                  {s.title}
                </div>
                <div className="truncate text-xs text-[#6B645B]">
                  {s.subtitle}
                </div>
              </div>
            </button>
          ))}
          {loading && (
            <div className="px-3.5 py-2 text-xs text-[#6B645B]">
              Searching open map data…
            </div>
          )}
        </div>
      )}
    </div>
  );
}
