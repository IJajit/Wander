"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Compass,
  Layers,
  LocateFixed,
  Sparkles,
} from "lucide-react";
import { CURATED_MILAN_PLACES, MILAN_NEIGHBORHOODS } from "@/data/milan";
import { haversineMeters, isInMilan, MILAN_CENTER } from "@/lib/geo";
import {
  loadJournal,
  moveSavedPlace,
  removeSavedPlace,
  saveJournal,
  upsertSavedPlace,
} from "@/lib/storage";
import {
  CATEGORY_META,
  type MapLayerToggles,
  type Place,
  type PlaceCategory,
  type SavedEntry,
  type SearchSuggestion,
  type WanderResult,
} from "@/lib/types";
import { JournalDrawer } from "@/components/JournalDrawer";
import { MapCanvas } from "@/components/MapCanvas";
import { PlaceDrawer } from "@/components/PlaceDrawer";
import { SearchBar } from "@/components/SearchBar";
import { WanderPanel } from "@/components/WanderPanel";

const ALL_CATEGORIES: Array<"all" | PlaceCategory> = [
  "all",
  "history",
  "food",
  "art",
  "museums",
  "parks",
  "aperitivo",
  "hidden",
];

type PanelMode = "none" | "wander" | "category";

export default function HomePage() {
  const [viewport, setViewport] = useState<{
    lat: number;
    lng: number;
    zoom: number;
    radiusMeters: number;
  }>({
    lat: MILAN_CENTER.lat,
    lng: MILAN_CENTER.lng,
    zoom: 13.8,
    radiusMeters: 1600,
  });
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [activeCategory, setActiveCategory] = useState<"all" | PlaceCategory>(
    "all"
  );
  const [layers, setLayers] = useState<MapLayerToggles>({
    streetLabels: true,
    transit: false,
    shopping: false,
    food: false,
  });
  const [layersOpen, setLayersOpen] = useState(false);

  const [panelMode, setPanelMode] = useState<PanelMode>("none");
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [liveCategoryPlaces, setLiveCategoryPlaces] = useState<Place[]>([]);
  const [loadingCategory, setLoadingCategory] = useState(false);
  const [wanderResult, setWanderResult] = useState<WanderResult | null>(null);
  const [wanderLoading, setWanderLoading] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [journal, setJournal] = useState<SavedEntry[]>([]);
  const [flyToRequest, setFlyToRequest] = useState<{
    lat: number;
    lng: number;
    zoom?: number;
    seq: number;
  } | null>(null);
  const seqRef = useRef(0);

  const flyTo = useCallback((lat: number, lng: number, zoom?: number) => {
    seqRef.current += 1;
    setFlyToRequest({ lat, lng, zoom, seq: seqRef.current });
  }, []);

  useEffect(() => {
    setJournal(loadJournal());
  }, []);

  const updateJournal = useCallback((next: SavedEntry[]) => {
    setJournal(next);
    saveJournal(next);
  }, []);

  const handleLocateMe = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserLocation(coords);
        flyTo(coords.lat, coords.lng, 15.2);
      },
      () => {},
      { enableHighAccuracy: true, timeout: 7000 }
    );
  }, [flyTo]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserLocation(coords);
        if (isInMilan(coords.lat, coords.lng)) {
          setViewport((prev) => ({
            ...prev,
            lat: coords.lat,
            lng: coords.lng,
          }));
          flyTo(coords.lat, coords.lng, 15);
        }
      },
      () => {},
      { timeout: 5000 }
    );
  }, [flyTo]);

  // Dynamically load live OSM places in the current zoomed area whenever a category is active
  useEffect(() => {
    if (activeCategory === "all") {
      setLiveCategoryPlaces([]);
      setLoadingCategory(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoadingCategory(true);
      try {
        const params = new URLSearchParams({
          lat: viewport.lat.toFixed(5),
          lng: viewport.lng.toFixed(5),
          radius: String(viewport.radiusMeters),
          category: activeCategory,
        });
        const res = await fetch(`/api/nearby?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        const osmList: Place[] = Array.isArray(data?.osmPlaces)
          ? data.osmPlaces
          : [];
        setLiveCategoryPlaces(osmList);
      } catch {
        // Ignore aborted requests on rapid pan/zoom
      } finally {
        setLoadingCategory(false);
      }
    }, 450);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [activeCategory, viewport.lat, viewport.lng, viewport.radiusMeters]);

  const nearestNeighborhood = useMemo(() => {
    let best = MILAN_NEIGHBORHOODS[0];
    let bestDist = Infinity;
    for (const n of MILAN_NEIGHBORHOODS) {
      const d = haversineMeters(
        viewport.lat,
        viewport.lng,
        n.center[1],
        n.center[0]
      );
      if (d < bestDist) {
        bestDist = d;
        best = n;
      }
    }
    return bestDist < 3000 ? best.name : "Nearby";
  }, [viewport.lat, viewport.lng]);

  // Merge curated Milan places + live OSM places inside current zoom radius
  const visiblePlaces = useMemo(() => {
    const refPoint = userLocation ?? viewport;
    const curatedFiltered = CURATED_MILAN_PLACES.filter(
      (p) => activeCategory === "all" || p.category === activeCategory
    ).map((p) => ({
      ...p,
      distanceMeters: haversineMeters(
        refPoint.lat,
        refPoint.lng,
        p.lat,
        p.lng
      ),
    }));

    if (activeCategory === "all") {
      return curatedFiltered.sort(
        (a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0)
      );
    }

    const seen = new Set(curatedFiltered.map((p) => p.name.toLowerCase()));
    const merged: Place[] = [...curatedFiltered];

    for (const p of liveCategoryPlaces) {
      const key = p.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push({
        ...p,
        category: activeCategory,
        neighborhood:
          p.neighborhood && p.neighborhood !== "Nearby"
            ? p.neighborhood
            : nearestNeighborhood,
        distanceMeters: haversineMeters(
          refPoint.lat,
          refPoint.lng,
          p.lat,
          p.lng
        ),
      });
    }

    return merged.sort(
      (a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0)
    );
  }, [
    activeCategory,
    liveCategoryPlaces,
    nearestNeighborhood,
    userLocation,
    viewport,
  ]);

  const filteredWanderPlaces = useMemo(() => {
    const list = wanderResult?.discoveries ?? [];
    if (activeCategory === "all") return list;
    return list.filter((p) => p.category === activeCategory);
  }, [wanderResult, activeCategory]);

  const selectedEntry = useMemo(
    () => journal.find((e) => e.place.id === selectedPlace?.id) ?? null,
    [journal, selectedPlace]
  );

  function handleCategoryClick(cat: "all" | PlaceCategory) {
    setActiveCategory(cat);
    if (cat === "all") {
      setPanelMode("none");
      return;
    }
    setPanelMode("category");
  }

  async function handleWander() {
    setWanderLoading(true);
    setPanelMode("wander");
    setActiveCategory("all");
    setSelectedPlace(null);
    try {
      const res = await fetch("/api/wander", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat: viewport.lat,
          lng: viewport.lng,
          neighborhood: nearestNeighborhood,
        }),
      });
      if (!res.ok) throw new Error("Wander request failed");
      const data: WanderResult = await res.json();
      setWanderResult(data);
    } catch {
      setWanderResult({
        center: { lat: viewport.lat, lng: viewport.lng },
        areaSummary:
          "Open-data servers are busy right now — tap any curated pin or try Wander again in a moment.",
        mode: "open-data",
        discoveries: [],
        generatedAt: new Date().toISOString(),
      });
    } finally {
      setWanderLoading(false);
    }
  }

  function handlePickSuggestion(s: SearchSuggestion) {
    flyTo(s.lat, s.lng, 15.6);
    if (s.place) {
      setSelectedPlace(s.place);
      return;
    }
    setSelectedPlace({
      id: `search-${s.id}`,
      name: s.title,
      category: "hidden",
      neighborhood: s.subtitle,
      lat: s.lat,
      lng: s.lng,
      shortBrief: `Exploring ${s.title}.`,
      history: "Fetching live Wikipedia context for this location…",
      culturalNote:
        "Hit Wander while centered here to uncover nearby stories, cafes, and hidden corners.",
      source: "osm",
      wikiTitle: s.title,
    });
  }

  function handleMapClickCoord(coord: { lat: number; lng: number }) {
    setLayersOpen(false);
    setSelectedPlace({
      id: `pin-${coord.lat.toFixed(4)}-${coord.lng.toFixed(4)}`,
      name:
        nearestNeighborhood !== "Nearby"
          ? `Around ${nearestNeighborhood}`
          : "Dropped Pin",
      category: "hidden",
      neighborhood: nearestNeighborhood,
      lat: coord.lat,
      lng: coord.lng,
      shortBrief: "Checking nearby history and stories around this exact spot.",
      history:
        "We're checking Wikipedia GeoSearch for landmarks right around this point. You can also ask the guide a question below.",
      culturalNote:
        "Tip: press Wander Here to scan nearby restaurants, museums, and hidden corners around this pin.",
      source: "osm",
    });
  }

  function handleToggleSave(place: Place) {
    if (journal.some((e) => e.place.id === place.id)) {
      updateJournal(removeSavedPlace(journal, place.id));
    } else {
      updateJournal(upsertSavedPlace(journal, place));
    }
  }

  function handleSaveNote(place: Place, note: string) {
    updateJournal(upsertSavedPlace(journal, place, note));
  }

  let panelTitle = "";
  let panelSubtitle: string | undefined;
  let panelFooter: string | undefined;
  let panelPlaces: Place[] = [];

  if (panelMode === "wander") {
    panelTitle = "Nearby Discoveries";
    panelSubtitle = wanderResult?.areaSummary;
    panelPlaces = filteredWanderPlaces;
    panelFooter =
      wanderResult?.mode === "gemini"
        ? "Powered by Open Data + Gemini"
        : "Powered by OpenStreetMap + Wikipedia";
  } else if (panelMode === "category" && activeCategory !== "all") {
    const meta = CATEGORY_META[activeCategory];
    panelTitle = meta.label;
    panelSubtitle = loadingCategory
      ? `Scanning this area for ${meta.label.toLowerCase()}…`
      : `${visiblePlaces.length} places in view · Zoom in or out to update.`;
    panelPlaces = visiblePlaces;
    panelFooter = "Curated + Live OpenStreetMap";
  }

  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden bg-[#FAF7F2]">
      {/* Full-bleed clean interactive map */}
      <MapCanvas
        center={viewport}
        userLocation={userLocation}
        places={visiblePlaces}
        wanderPlaces={filteredWanderPlaces}
        selectedPlaceId={selectedPlace?.id ?? null}
        layers={layers}
        onSelectPlace={(p) => {
          setSelectedPlace(p);
          flyTo(p.lat, p.lng, 15.6);
        }}
        onViewportChange={setViewport}
        onMapClickCoord={handleMapClickCoord}
        flyToRequest={flyToRequest}
      />

      {/* Top floating bar */}
      <header className="pointer-events-none fixed left-0 right-0 top-0 z-30 flex flex-col gap-2 p-3 md:p-4">
        <div className="pointer-events-auto flex items-center gap-2.5">
          {/* Brand mark */}
          <button
            type="button"
            onClick={() => {
              setSelectedPlace(null);
              setActiveCategory("all");
              setPanelMode("none");
              flyTo(MILAN_CENTER.lat, MILAN_CENTER.lng, 13.8);
            }}
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#E7E0D6] bg-white/95 px-3.5 py-2 shadow-[0_6px_24px_rgba(31,28,24,0.1)] backdrop-blur"
          >
            <Compass className="h-4 w-4 text-[#B85032]" />
            <span className="font-editorial text-base font-semibold tracking-tight text-[#1F1C18]">
              Wander
            </span>
          </button>

          {/* Search */}
          <div className="flex-1">
            <SearchBar
              curatedPlaces={CURATED_MILAN_PLACES}
              onPickSuggestion={handlePickSuggestion}
            />
          </div>

          {/* Journal button */}
          <button
            type="button"
            onClick={() => setJournalOpen(true)}
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#E7E0D6] bg-white/95 px-3.5 py-2 text-xs font-semibold text-[#1F1C18] shadow-[0_6px_24px_rgba(31,28,24,0.1)] backdrop-blur transition hover:border-[#B85032]"
          >
            <BookOpen className="h-4 w-4 text-[#B85032]" />
            <span className="hidden sm:inline">Journal</span>
            {journal.length > 0 && (
              <span className="rounded-full bg-[#B85032] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                {journal.length}
              </span>
            )}
          </button>
        </div>

        {/* Category filter strip (clean, no area pills) */}
        <div className="no-scrollbar pointer-events-auto flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {ALL_CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            const label = cat === "all" ? "All" : CATEGORY_META[cat].label;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-medium shadow-sm backdrop-blur transition ${
                  active
                    ? "border-[#B85032] bg-[#B85032] text-white"
                    : "border-[#E7E0D6] bg-white/92 text-[#1F1C18] hover:border-[#B85032]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Bottom center Wander CTA + Locate */}
      <div className="pointer-events-none fixed bottom-5 left-0 right-0 z-30 flex items-center justify-center gap-2.5 px-4">
        <button
          type="button"
          onClick={handleWander}
          disabled={wanderLoading}
          className="pointer-events-auto flex items-center gap-2 rounded-full bg-[#1F1C18] px-5 py-3 text-sm font-semibold text-[#FAF7F2] shadow-[0_10px_28px_rgba(31,28,24,0.3)] transition hover:bg-[#B85032] disabled:opacity-70"
        >
          <Sparkles className="h-4 w-4 text-[#FFE08A]" />
          {wanderLoading ? "Wandering…" : "Wander Here"}
        </button>

        <button
          type="button"
          onClick={handleLocateMe}
          aria-label="Center on my location"
          title="Center on my location"
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#E7E0D6] bg-white/95 text-[#1F1C18] shadow-[0_8px_22px_rgba(31,28,24,0.16)] backdrop-blur transition hover:border-[#B85032] hover:text-[#B85032]"
        >
          <LocateFixed className="h-4 w-4" />
        </button>
      </div>

      {/* Map Labels / Layers toggle above bottom-right zoom controls */}
      <div className="fixed bottom-[102px] right-2.5 z-30 flex flex-col items-end gap-2">
        {layersOpen && (
          <div className="w-52 rounded-2xl border border-[#E7E0D6] bg-white/95 p-3 shadow-[0_12px_32px_rgba(31,28,24,0.16)] backdrop-blur">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.09em] text-[#6B645B]">
              Map Labels
            </p>
            {(
              [
                ["streetLabels", "Street & Place Labels"],
                ["transit", "Bus Stops & Transit"],
                ["shopping", "Shopping"],
                ["food", "Food & Drink"],
              ] as Array<[keyof MapLayerToggles, string]>
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex cursor-pointer items-center justify-between py-1.5 text-xs text-[#1F1C18]"
              >
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={layers[key]}
                  onChange={() =>
                    setLayers((prev) => ({ ...prev, [key]: !prev[key] }))
                  }
                  className="h-3.5 w-3.5 accent-[#B85032]"
                />
              </label>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => setLayersOpen((o) => !o)}
          aria-label="Toggle map labels"
          title="Map labels & layers"
          className={`flex h-[30px] w-[30px] items-center justify-center rounded-lg border shadow-[0_4px_14px_rgba(31,28,24,0.12)] transition ${
            layersOpen
              ? "border-[#1F1C18] bg-[#1F1C18] text-white"
              : "border-[#E7E0D6] bg-white text-[#1F1C18] hover:border-[#B85032]"
          }`}
        >
          <Layers className="h-4 w-4" />
        </button>
      </div>

      {/* Right-hand panel (Wander / Category live results) */}
      {panelMode !== "none" && (
        <WanderPanel
          title={panelTitle}
          subtitle={panelSubtitle}
          footerLabel={panelFooter}
          places={panelPlaces}
          loading={panelMode === "wander" && wanderLoading}
          onClose={() => setPanelMode("none")}
          onSelectPlace={(p) => {
            setSelectedPlace(p);
            flyTo(p.lat, p.lng, 15.8);
          }}
        />
      )}

      {/* Minimal Place Drawer */}
      <PlaceDrawer
        place={selectedPlace}
        userLocation={userLocation}
        isSaved={Boolean(selectedEntry)}
        savedNote={selectedEntry?.note ?? ""}
        onClose={() => setSelectedPlace(null)}
        onToggleSave={handleToggleSave}
        onSaveNote={handleSaveNote}
      />

      {/* Field journal & export to notes drawer */}
      <JournalDrawer
        open={journalOpen}
        entries={journal}
        onClose={() => setJournalOpen(false)}
        onSelectPlace={(p) => {
          setSelectedPlace(p);
          flyTo(p.lat, p.lng, 15.6);
        }}
        onRemove={(id) => updateJournal(removeSavedPlace(journal, id))}
        onMove={(idx, dir) => updateJournal(moveSavedPlace(journal, idx, dir))}
      />
    </main>
  );
}