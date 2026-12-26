"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Compass, Info, Layers, LocateFixed, Route, Star, X } from "lucide-react";
import { CURATED_MILAN_PLACES, MILAN_NEIGHBORHOODS } from "@/data/milan";
import { dedupePlaces, haversineMeters, isInMilan, MILAN_CENTER } from "@/lib/geo";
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
} from "@/lib/types";
import { ItineraryDrawer } from "@/components/ItineraryDrawer";
import { JournalDrawer } from "@/components/JournalDrawer";
import { MapCanvas } from "@/components/MapCanvas";
import { PlaceDrawer } from "@/components/PlaceDrawer";
import { SearchBar } from "@/components/SearchBar";
import { WanderPanel } from "@/components/WanderPanel";
import { generateItinerary, loadSavedItinerary, saveItinerary, type SavedItinerary } from "@/lib/itinerary";

const EMPTY_PLACES: Place[] = [];
const ALL_CATEGORIES: Array<"all" | PlaceCategory> = [
  "all",
  "history",
  "art",
  "museums",
  "parks",
  "hidden",
  "food",
];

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
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [droppedPin, setDroppedPin] = useState<{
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
    culture: false,
  });
  const [layersOpen, setLayersOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [resetNorthSeq, setResetNorthSeq] = useState(0);
  const [mobilePinMenu, setMobilePinMenu] = useState<Place | null>(null);

  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [livePlaces, setLivePlaces] = useState<Place[]>([]);
  const [loadingLive, setLoadingLive] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [itineraryOpen, setItineraryOpen] = useState(false);
  const [itineraryActiveOnMap, setItineraryActiveOnMap] = useState(false);
  const [itinerary, setItinerary] = useState<SavedItinerary | null>(null);
  const [itinerarySaved, setItinerarySaved] = useState(false);
  const [itinerarySeed, setItinerarySeed] = useState(0);
  const [includeFood, setIncludeFood] = useState(true);
  const [journal, setJournal] = useState<SavedEntry[]>([]);
  const [flyToRequest, setFlyToRequest] = useState<{
    lat: number;
    lng: number;
    zoom?: number;
    seq: number;
  } | null>(null);
  const seqRef = useRef(0);
  const liveCacheRef = useRef<Map<string, Place[]>>(new Map());
  const allKnownLiveRef = useRef<Map<string, Place>>(new Map());
  const followUserRef = useRef(true);
  const lastGpsRef = useRef<{ lat: number; lng: number } | null>(null);

  const flyTo = useCallback((lat: number, lng: number, zoom?: number) => {
    seqRef.current += 1;
    setFlyToRequest({ lat, lng, zoom, seq: seqRef.current });
  }, []);

  useEffect(() => {
    setJournal(loadJournal());
    const savedIt = loadSavedItinerary();
    if (savedIt) { setItinerary(savedIt); setItinerarySaved(true); setIncludeFood(savedIt.includeFood !== false); }
  }, []);

  // Pre-warm all 6 Milan zones once on load (100% free Wikipedia + OSM, stored monotonically so pins never vanish)
  useEffect(() => {
    const zones = [
      { lat: 45.4642, lng: 9.1900 }, // Centro Storico
      { lat: 45.4790, lng: 9.1880 }, // Brera & Isola
      { lat: 45.4525, lng: 9.1740 }, // Navigli & Porta Ticinese
      { lat: 45.4730, lng: 9.2080 }, // Porta Venezia & Porta Romana
    ];
    let cancelled = false;
    // Defer live enrichment so initial mobile paint + map tiles render immediately
    const timer = setTimeout(async () => {
      for (let i = 0; i < zones.length; i += 2) {
        if (cancelled) return;
        const batch = zones.slice(i, i + 2);
        const results = await Promise.all(
          batch.map((q) =>
            fetch(`/api/nearby?lat=${q.lat}&lng=${q.lng}&radius=1800&category=all`)
              .then((r) => (r.ok ? r.json() : null))
              .catch(() => null)
          )
        );
        if (cancelled) return;
        let changed = false;
        for (const data of results) {
          const list: Place[] = Array.isArray(data?.osmPlaces) ? data.osmPlaces : [];
          for (const item of list) {
            if (!allKnownLiveRef.current.has(item.id)) {
              allKnownLiveRef.current.set(item.id, item);
              changed = true;
            }
          }
        }
        if (changed) {
          setLivePlaces(Array.from(allKnownLiveRef.current.values()));
        }
      }
    }, 900);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const updateJournal = useCallback((next: SavedEntry[]) => {
    setJournal(next);
    saveJournal(next);
  }, []);

  const handleLocateMe = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;

    if (locationEnabled) {
      // Disable live location tracking & hide gold dot
      setLocationEnabled(false);
      followUserRef.current = false;
      lastGpsRef.current = null;
      setUserLocation(null);
      return;
    }

    setLocationEnabled(true);
    followUserRef.current = true;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        lastGpsRef.current = coords;
        setUserLocation(coords);
        setDroppedPin(null);
        flyTo(coords.lat, coords.lng, 15.2);
      },
      () => {},
      { enableHighAccuracy: true, timeout: 7000 }
    );
  }, [flyTo, locationEnabled]);

  // Live GPS tracking runs ONLY when the user has location enabled
  useEffect(() => {
    if (!locationEnabled) return;
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        const prev = lastGpsRef.current;
        const movedMeters = prev
          ? haversineMeters(prev.lat, prev.lng, coords.lat, coords.lng)
          : Infinity;

        setUserLocation(coords);

        if (isInMilan(coords.lat, coords.lng) && followUserRef.current && movedMeters >= 30) {
          lastGpsRef.current = coords;
          flyTo(coords.lat, coords.lng, prev ? undefined : 15.2);
        } else if (!prev) {
          lastGpsRef.current = coords;
        }
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 8000, timeout: 10000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [flyTo, locationEnabled]);

  // Live GPS tracking while walking — updates the blue dot automatically and gently follows inside Milan
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        const prev = lastGpsRef.current;
        const movedMeters = prev
          ? haversineMeters(prev.lat, prev.lng, coords.lat, coords.lng)
          : Infinity;

        setUserLocation(coords);

        if (isInMilan(coords.lat, coords.lng) && followUserRef.current && movedMeters >= 25) {
          lastGpsRef.current = coords;
          setViewport((p) => ({ ...p, lat: coords.lat, lng: coords.lng }));
          flyTo(coords.lat, coords.lng, prev ? undefined : 15.2);
        } else if (!prev) {
          lastGpsRef.current = coords;
        }
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [flyTo]);

  // When a category filter is active, always search the visible map area (so zooming out shows everything in view).
  // Only lock tightly to droppedPin when browsing "All" / "Nearby".
  const searchCenter = activeCategory === "all" && droppedPin ? droppedPin : viewport;
  const searchRadius =
    activeCategory === "all" && droppedPin
      ? Math.min(900, viewport.radiusMeters)
      : viewport.radiusMeters;

  // Live open-data fetch merges into allKnownLiveRef monotonically — NEVER overwrites existing map pins
  useEffect(() => {
    if (!droppedPin || !panelOpen) return;
    const latKey = droppedPin.lat.toFixed(3);
    const lngKey = droppedPin.lng.toFixed(3);
    const cacheKey = `${activeCategory}:${latKey}:${lngKey}`;

    const mergeIntoKnown = (items: Place[]) => {
      let changed = false;
      for (const item of items) {
        if (!allKnownLiveRef.current.has(item.id)) {
          allKnownLiveRef.current.set(item.id, item);
          changed = true;
        }
      }
      if (changed) {
        setLivePlaces(Array.from(allKnownLiveRef.current.values()));
      }
    };

    const cached = liveCacheRef.current.get(cacheKey);
    if (cached) {
      mergeIntoKnown(cached);
      setLoadingLive(false);
      return;
    }

    const controller = new AbortController();
    setLoadingLive(true);
    fetch(
      `/api/nearby?lat=${droppedPin.lat.toFixed(4)}&lng=${droppedPin.lng.toFixed(4)}&radius=800&category=${activeCategory}`,
      { signal: controller.signal }
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        const list: Place[] = Array.isArray(data.osmPlaces) ? data.osmPlaces : [];
        liveCacheRef.current.set(cacheKey, list);
        mergeIntoKnown(list);
      })
      .catch(() => {})
      .finally(() => setLoadingLive(false));

    return () => controller.abort();
  }, [droppedPin, panelOpen, activeCategory]);

  const nearestNeighborhood = useMemo(() => {
    let best = MILAN_NEIGHBORHOODS[0];
    let bestDist = Infinity;
    for (const n of MILAN_NEIGHBORHOODS) {
      const d = haversineMeters(
        searchCenter.lat,
        searchCenter.lng,
        n.center[1],
        n.center[0]
      );
      if (d < bestDist) {
        bestDist = d;
        best = n;
      }
    }
    return bestDist < 3000 ? best.name : "Nearby";
  }, [searchCenter.lat, searchCenter.lng]);

  // Deduplicate ONLY when category or live places change — NEVER on pan/zoom/GPS ticks!
  const dedupedPlaces = useMemo(() => {
    const curatedFiltered = CURATED_MILAN_PLACES.filter(
      (p) =>
        activeCategory === "all" ||
        p.category === activeCategory ||
        (activeCategory === "food" && p.category === "aperitivo")
    );
    const seen = new Set(curatedFiltered.map((p) => p.name.toLowerCase()));
    const merged: Place[] = [...curatedFiltered];

    for (const p of livePlaces) {
      const catMatch =
        activeCategory === "all" ||
        p.category === activeCategory ||
        (activeCategory === "food" && p.category === "aperitivo");
      if (!catMatch) continue;
      const key = p.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(p.category === "aperitivo" ? { ...p, category: "food" } : p);
    }

    return dedupePlaces(merged);
  }, [activeCategory, livePlaces]);

  // Distance-sort list ONLY when the Explore/Nearby list panel is actually open
  const visiblePlaces = useMemo(() => {
    if (!panelOpen) return dedupedPlaces;
    const refPoint = activeCategory === "all" && droppedPin ? droppedPin : viewport;
    return dedupedPlaces
      .map((p) => ({
        ...p,
        neighborhood:
          p.neighborhood && p.neighborhood !== "Nearby"
            ? p.neighborhood
            : nearestNeighborhood,
        distanceMeters: haversineMeters(refPoint.lat, refPoint.lng, p.lat, p.lng),
      }))
      .sort((a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0));
  }, [panelOpen, dedupedPlaces, activeCategory, droppedPin, viewport, nearestNeighborhood]);

  const mapPlaces = useMemo(
    () => (itineraryActiveOnMap && itinerary ? itinerary.stops.map((st) => st.place) : dedupedPlaces),
    [itineraryActiveOnMap, itinerary, dedupedPlaces]
  );

  const handleSelectPlace = useCallback(
    (p: Place) => {
      setSelectedPlace(p);
      flyTo(p.lat, p.lng);
    },
    [flyTo]
  );

  const selectedEntry = useMemo(
    () => journal.find((e) => e.place.id === selectedPlace?.id) ?? null,
    [journal, selectedPlace]
  );


  const allPoolForItinerary = useMemo(() => {
    const map = new Map<string, Place>();
    for (const p of CURATED_MILAN_PLACES) map.set(p.id, p);
    for (const p of livePlaces) if (!map.has(p.id)) map.set(p.id, p);
    return Array.from(map.values());
  }, [livePlaces]);

  function handleOpenItinerary() {
    setPanelOpen(false);
    setJournalOpen(false);
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setSelectedPlace(null);
    }
    if (!itinerary) {
      const excluded = new Set(journal.map((e) => e.place.id));
      const start = droppedPin ?? userLocation ?? viewport;
      const fresh = generateItinerary(allPoolForItinerary, excluded, start, 0, new Date(), includeFood);
      setItinerary(fresh);
      setItinerarySaved(false);
    }
    setItineraryActiveOnMap(true);
    setItineraryOpen((open) => !open);
  }

  function handleShuffleItinerary() {
    const nextSeed = itinerarySeed + 1;
    setItinerarySeed(nextSeed);
    const excluded = new Set(journal.map((e) => e.place.id));
    const start = droppedPin ?? userLocation ?? viewport;
    const fresh = generateItinerary(allPoolForItinerary, excluded, start, nextSeed, new Date(), includeFood);
    setItinerary(fresh);
    setItineraryActiveOnMap(true);
    setItinerarySaved(false);
  }

  function handleToggleFood() {
    const next = !includeFood;
    setIncludeFood(next);
    const excluded = new Set(journal.map((e) => e.place.id));
    const start = droppedPin ?? userLocation ?? viewport;
    const fresh = generateItinerary(allPoolForItinerary, excluded, start, itinerarySeed, new Date(), next);
    setItinerary(fresh);
    setItineraryActiveOnMap(true);
    setItinerarySaved(false);
  }
  function handleSaveItinerary() {
    if (!itinerary) return;
    saveItinerary(itinerary);
    setItinerarySaved(true);
  }

  function handleClearSavedItinerary() {
    saveItinerary(null);
    setItinerarySaved(false);
  }

  const routeStops = useMemo(
    () =>
      itineraryActiveOnMap && itinerary
        ? itinerary.stops.map((s) => ({
            order: s.order,
            id: s.place.id,
            lat: s.place.lat,
            lng: s.place.lng,
            color: CATEGORY_META[s.place.category].color,
            name: s.place.name,
          }))
        : [],
    [itineraryActiveOnMap, itinerary]
  );
  function handleCategoryClick(cat: "all" | PlaceCategory) {
    setActiveCategory(cat);
    setPanelOpen(true);
  }

  function handlePickSuggestion(s: SearchSuggestion) {
    followUserRef.current = false;
    setDroppedPin({ lat: s.lat, lng: s.lng });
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
      culturalNote: "Click the location link above for walking directions.",
      source: "osm",
      wikiTitle: s.title,
    });
  }

  function handleMapClickCoord(coord: { lat: number; lng: number }) {
    setLayersOpen(false);
    followUserRef.current = false;
    setDroppedPin(coord);
    const pinPlace: Place = {
      id: `pin-${coord.lat.toFixed(4)}-${coord.lng.toFixed(4)}`,
      name: "Locating this spot…",
      category: "hidden",
      neighborhood: nearestNeighborhood,
      lat: coord.lat,
      lng: coord.lng,
      shortBrief: "Looking up the closest landmark around this spot.",
      history: "Fetching live Wikipedia context for this exact coordinate…",
      culturalNote: "Your explorer pin is active — the list on the right updates with places right around you.",
      source: "osm",
    };

    if (typeof window !== "undefined" && window.innerWidth < 768) {
      // Mobile: keep map open and show two compact popup buttons above Location
      setSelectedPlace(null);
      setPanelOpen(false);
      setMobilePinMenu(pinPlace);
      return;
    }

    setMobilePinMenu(null);
    setSelectedPlace(null);
    setPanelOpen(true);
  }

  function handleToggleSave(place: Place) {
    if (journal.some((e) => e.place.id === place.id)) {
      updateJournal(removeSavedPlace(journal, place.id));
    } else {
      updateJournal(upsertSavedPlace(journal, place));
    }
  }


  async function handleTellMeAStory() {
    if (!droppedPin) return;
    setPanelOpen(false);
    setItineraryOpen(false);
    const pinId = `story-spot-${droppedPin.lat.toFixed(4)}-${droppedPin.lng.toFixed(4)}`;
    setSelectedPlace({
      id: pinId,
      name: nearestNeighborhood !== "Nearby" ? `Story of ${nearestNeighborhood}` : "Story of this spot",
      category: "history",
      neighborhood: nearestNeighborhood,
      lat: droppedPin.lat,
      lng: droppedPin.lng,
      shortBrief: "A story written for this exact corner.",
      history: "Listening to this corner’s history…",
      culturalNote: "",
      source: "osm",
    });

    try {
      const res = await fetch(
        `/api/story?mode=spot&lat=${droppedPin.lat.toFixed(5)}&lng=${droppedPin.lng.toFixed(5)}&area=${encodeURIComponent(nearestNeighborhood)}`
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data?.story) {
        setSelectedPlace((prev) =>
          prev && prev.id === pinId
            ? {
                ...prev,
                name: data.title ? data.title : prev.name,
                neighborhood: data.area ? data.area : prev.neighborhood,
                history: data.story,
              }
            : prev
        );
      }
    } catch {
      // Keep calm placeholder
    }
  }
  function handleSaveNote(place: Place, note: string) {
    updateJournal(upsertSavedPlace(journal, place, note));
  }

  const panelTitle =
    activeCategory === "all"
      ? droppedPin
        ? "Nearby"
        : "Explore This Area"
      : CATEGORY_META[activeCategory].label;

  const panelSubtitle = loadingLive
    ? `Scanning this area for ${
        activeCategory === "all"
          ? "places to explore"
          : CATEGORY_META[activeCategory].label.toLowerCase()
      }…`
    : `${visiblePlaces.length} places in view · Zoom or drop a pin anywhere.`;

  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden bg-[#FAF7F2]">
      {/* Full-bleed clean interactive map */}
      <MapCanvas
        center={viewport}
        userLocation={userLocation}
        droppedPin={droppedPin}
        places={mapPlaces}
        wanderPlaces={EMPTY_PLACES}
        selectedPlaceId={selectedPlace?.id ?? null}
        layers={layers}
        onSelectPlace={handleSelectPlace}
        onViewportChange={setViewport}
        onMapClickCoord={handleMapClickCoord}
        flyToRequest={flyToRequest}
        resetNorthSeq={resetNorthSeq}
        itineraryStops={routeStops}
      />

      {/* Top floating bar: Search + Journal, then Category Filters */}
      <header className="pointer-events-none fixed left-0 right-0 top-0 z-30 flex flex-col gap-2 p-3 md:p-4">
        <div className="pointer-events-auto flex items-center gap-2.5">
          <div className="flex-1">
            <SearchBar
              curatedPlaces={CURATED_MILAN_PLACES}
              onPickSuggestion={handlePickSuggestion}
            />
          </div>

          {droppedPin && (
            <button
              type="button"
              onClick={() => {
                setDroppedPin(null);
                setMobilePinMenu(null);
              }}
              className="hidden shrink-0 items-center gap-1 rounded-full border border-[#E7E0D6] bg-white/95 px-3 py-2 text-xs font-semibold text-[#1F1C18] shadow-[0_6px_24px_rgba(31,28,24,0.1)] backdrop-blur transition hover:border-[#B85032] md:flex"
              title="Clear dropped pin"
            >
              <X className="h-3.5 w-3.5 text-[#B85032]" />
              Clear pin
            </button>
          )}
          {droppedPin && (
            <button
              type="button"
              onClick={() => void handleTellMeAStory()}
              className="hidden shrink-0 items-center gap-1.5 rounded-full border border-[#E7E0D6] bg-white/95 px-3.5 py-2 text-xs font-semibold text-[#1F1C18] shadow-[0_6px_24px_rgba(31,28,24,0.1)] backdrop-blur transition hover:border-[#B85032] md:flex"
              title="Tell me a story about this pin"
            >
              <Star className="h-4 w-4 text-[#B85032]" />
              Tell me a story
            </button>
          )}
          <button
            type="button"
            onClick={handleOpenItinerary}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold shadow-[0_6px_24px_rgba(31,28,24,0.1)] backdrop-blur transition ${
              itineraryOpen
                ? "border-[#1F1C18] bg-[#1F1C18] text-[#FAF7F2]"
                : "border-[#E7E0D6] bg-white/95 text-[#1F1C18] hover:border-[#B85032]"
            }`}
            title="Create day itinerary"
          >
            <Route className={`h-4 w-4 ${itineraryOpen ? "text-[#FFE08A]" : "text-[#B85032]"}`} />
            <span className="hidden sm:inline">Itinerary</span>
          </button>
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

        {/* Category filter strip */}
        <div className="no-scrollbar pointer-events-auto flex items-center gap-1.5 overflow-x-auto pb-0.5">

                    {activeCategory !== "all" && (
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className="shrink-0 rounded-full border border-[#B85032] bg-[#FBECE7] px-3 py-1.5 text-[11px] font-medium text-[#B85032] shadow-sm"
            >
              Clear filter ×
            </button>
          )}
                    {itineraryActiveOnMap && (
            <button
              type="button"
              onClick={() => {
                setItineraryActiveOnMap(false);
                setItineraryOpen(false);
              }}
              className="shrink-0 rounded-full border border-[#1F1C18] bg-[#1F1C18] px-3 py-1.5 text-[11px] font-medium text-[#FAF7F2] shadow-sm"
            >
              Clear Itinerary ×
            </button>
          )}
          {ALL_CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            const label = cat === "all" ? "All" : CATEGORY_META[cat].label;
            const dotColor = cat === "all" ? "#1F1C18" : CATEGORY_META[cat].color;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                style={
                  active
                    ? { backgroundColor: dotColor, borderColor: dotColor, color: "#FFFFFF" }
                    : undefined
                }
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-medium shadow-sm backdrop-blur transition ${
                  active
                    ? ""
                    : "border-[#E7E0D6] bg-white/92 text-[#1F1C18] hover:border-[#1F1C18]"
                }`}
              >
                {cat !== "all" && (
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: active ? "#FFFFFF" : dotColor }}
                  />
                )}
                {label}
              </button>
            );
          })}


        </div>
      </header>

      {/* Bottom-left mobile pin popups + Location button */}
      <div className="fixed bottom-5 left-4 z-30 flex flex-col items-start gap-2">
        {droppedPin && (
          <div className="flex flex-col items-start gap-1.5">
            <button
              type="button"
              onClick={() => {
                setDroppedPin(null);
                setMobilePinMenu(null);
              }}
              className="flex items-center gap-1.5 rounded-full border border-[#E7E0D6] bg-white/95 px-3.5 py-2 text-xs font-semibold text-[#1F1C18] shadow-[0_8px_22px_rgba(31,28,24,0.18)] backdrop-blur hover:border-[#B85032] md:hidden"
            >
              <X className="h-3.5 w-3.5 text-[#B85032]" />
              Clear pin
            </button>
            <button
              type="button"
              onClick={() => {
                setMobilePinMenu(null);
                void handleTellMeAStory();
              }}
              className="flex items-center gap-1.5 rounded-full border border-[#E7E0D6] bg-white/95 px-3.5 py-2 text-xs font-semibold text-[#1F1C18] shadow-[0_8px_22px_rgba(31,28,24,0.18)] backdrop-blur hover:border-[#B85032] md:hidden"
            >
              <Star className="h-3.5 w-3.5 text-[#B85032]" />
              Tell me a story
            </button>
            {mobilePinMenu && (
              <button
                type="button"
                onClick={() => {
                  setSelectedPlace(null);
                  setPanelOpen(true);
                  setMobilePinMenu(null);
                }}
                className="flex items-center gap-1.5 rounded-full border border-[#E7E0D6] bg-white/95 px-3.5 py-2 text-xs font-semibold text-[#1F1C18] shadow-[0_8px_22px_rgba(31,28,24,0.18)] backdrop-blur hover:border-[#B85032] md:hidden"
              >
                <Compass className="h-3.5 w-3.5 text-[#B85032]" />
                Nearby
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleLocateMe}
          aria-label={locationEnabled ? "Disable location" : "Enable location"}
          title={locationEnabled ? "Disable location" : "Enable location"}
          className={`flex h-11 w-11 items-center justify-center rounded-full border shadow-[0_8px_22px_rgba(31,28,24,0.16)] backdrop-blur transition ${
            locationEnabled
              ? "border-[#1F1C18] bg-[#1F1C18] text-[#FFE08A] hover:border-[#B85032] hover:bg-[#B85032] hover:text-white"
              : "border-[#E7E0D6] bg-white/95 text-[#1F1C18] hover:border-[#B85032] hover:text-[#B85032]"
          }`}
        >
          <LocateFixed className="h-4 w-4" />
        </button>
      </div>

      {/* Map Labels / Layers toggle cleanly above bottom-right zoom + attribution */}
      <div className="fixed bottom-[114px] right-2.5 z-30 flex flex-col items-end gap-2">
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
                ["culture", "Museums & Landmarks"],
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
          onClick={() => setResetNorthSeq((n) => n + 1)}
          aria-label="Reset map to North"
          title="Face North"
          className="flex h-[30px] w-[30px] items-center justify-center rounded-lg border border-[#E7E0D6] bg-white text-[#1F1C18] shadow-[0_4px_14px_rgba(31,28,24,0.12)] transition hover:border-[#B85032]"
        >
          <Compass className="h-4 w-4" />
        </button>

        

        <button
          type="button"
          onClick={() => { setAboutOpen(false); setLayersOpen((o) => !o); }}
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

      {/* About Wander (i) button cleanly below Zoom */}
      <div className="fixed bottom-[10px] right-2.5 z-30 flex flex-col items-end">
        <button
          type="button"
          onClick={() => {
            setLayersOpen(false);
            setAboutOpen((o) => !o);
          }}
          aria-label="About Wander"
          title="About Wander"
          className={`flex h-[30px] w-[30px] items-center justify-center rounded-lg border shadow-[0_4px_14px_rgba(31,28,24,0.12)] transition ${
            aboutOpen
              ? "border-[#1F1C18] bg-[#1F1C18] text-white"
              : "border-[#E7E0D6] bg-white text-[#1F1C18] hover:border-[#B85032]"
          }`}
        >
          <Info className="h-4 w-4" />
        </button>
      </div>

      {/* Minimal About Wander card */}
      {aboutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-[2px]"
          onClick={() => setAboutOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-[#E7E0D6] bg-[#FAF7F2] p-5 text-[#1F1C18] shadow-[0_24px_60px_rgba(31,28,24,0.22)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl font-semibold leading-tight">Wander</h2>
                <p className="mt-0.5 text-xs text-[#6B645B]">A simple map-first cultural exploration.</p>
              </div>
              <button
                type="button"
                onClick={() => setAboutOpen(false)}
                aria-label="Close about card"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E7E0D6] bg-white text-[#6B645B] transition hover:border-[#1F1C18] hover:text-[#1F1C18]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs leading-relaxed text-[#3E3932]">
              <p>
                <span className="font-semibold text-[#1F1C18]">Curated discovery:</span>{" "}
                Explore landmarks, modern architecture, museums, parks, hidden corners, and local
                food spots across Milan.
              </p>
              <p>
                <span className="font-semibold text-[#1F1C18]">Itinerary planning:</span>{" "}
                Generate an instant full-day route matched to sunset timings, with an optional food
                toggle and Google Maps directions link.
              </p>
              <p>
                <span className="font-semibold text-[#1F1C18]">Journal:</span>{" "}
                Bookmark favorites, write personal notes, and export your list cleanly to Notes.
                Everything is stored locally in your browser.
              </p>
              <p>
                <span className="font-semibold text-[#1F1C18]">Pin stories:</span>{" "}
                Tap anywhere on the map to drop a pin, browse what is nearby, or tap{" "}
                <span className="font-medium text-[#1F1C18]">Tell me a story</span> for the history
                behind that exact corner.
              </p>
            </div>

            <div className="mt-4 border-t border-[#E7E0D6] pt-3 text-[11px] leading-relaxed text-[#6B645B]">
              <p className="font-semibold uppercase tracking-[0.08em] text-[#8A8277]">Sources</p>
              <p className="mt-1">
                Map tiles &amp; data by{" "}
                <a
                  href="https://www.openstreetmap.org/copyright"
                  target="_blank"
                  rel="noreferrer"
                  className="underline hover:text-[#B85032]"
                >
                  OpenStreetMap
                </a>{" "}
                &amp;{" "}
                <a
                  href="https://openfreemap.org/"
                  target="_blank"
                  rel="noreferrer"
                  className="underline hover:text-[#B85032]"
                >
                  OpenFreeMap
                </a>
                . Historical references from{" "}
                <a
                  href="https://en.wikipedia.org/"
                  target="_blank"
                  rel="noreferrer"
                  className="underline hover:text-[#B85032]"
                >
                  Wikipedia
                </a>
                . Spot narratives powered by Gemini.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Live auto-updating right-hand panel */}
      {panelOpen && (
        <WanderPanel
          title={panelTitle}
          subtitle={panelSubtitle}
          places={mapPlaces}
          loading={loadingLive && visiblePlaces.length === 0}
          hideCategoryBadge={activeCategory !== "all"}
          onClose={() => setPanelOpen(false)}
          onSelectPlace={(p) => {
            if (typeof window !== "undefined" && window.innerWidth < 768) setPanelOpen(false);
            setSelectedPlace(p);
            flyTo(p.lat, p.lng);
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


      {/* Daily itinerary drawer (Save + Shuffle + Google Maps links, route highlighted on map) */}
      <ItineraryDrawer
        open={itineraryOpen}
        itinerary={itinerary}
        isSaved={itinerarySaved}
        includeFood={includeFood}
        userLocation={userLocation}
        onClose={() => setItineraryOpen(false)}
        onToggleFood={handleToggleFood}
        onShuffle={handleShuffleItinerary}
        onSave={handleSaveItinerary}
        onClearSaved={handleClearSavedItinerary}
        onSelectPlace={(p) => {
          if (typeof window !== "undefined" && window.innerWidth < 768) {
            setItineraryOpen(false);
          }
          setSelectedPlace(p);
          flyTo(p.lat, p.lng);
        }}
      />
      {/* Field journal & export to notes drawer */}
      <JournalDrawer
        open={journalOpen}
        entries={journal}
        onClose={() => setJournalOpen(false)}
        onSelectPlace={handleSelectPlace}
        onRemove={(id) => updateJournal(removeSavedPlace(journal, id))}
        onMove={(idx, dir) => updateJournal(moveSavedPlace(journal, idx, dir))}
      />
    </main>
  );
}