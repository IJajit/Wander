"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import { haversineMeters } from "@/lib/geo";
import { CATEGORY_META, type MapLayerToggles, type Place } from "@/lib/types";

interface MapCanvasProps {
  center: { lat: number; lng: number };
  userLocation: { lat: number; lng: number } | null;
  droppedPin: { lat: number; lng: number } | null;
  places: Place[];
  wanderPlaces: Place[];
  selectedPlaceId: string | null;
  layers: MapLayerToggles;
  onSelectPlace: (place: Place) => void;
  onViewportChange: (view: {
    lat: number;
    lng: number;
    zoom: number;
    radiusMeters: number;
  }) => void;
  onMapClickCoord: (coord: { lat: number; lng: number }) => void;
  onClearDroppedPin?: () => void;
  flyToRequest: { lat: number; lng: number; zoom?: number; seq: number } | null;
  resetNorthSeq?: number;
  itineraryStops?: Array<{ order: number; id: string; lat: number; lng: number; color: string; name: string }>;
}

const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
const LABEL_ZOOM_THRESHOLD = 16.2;

const FOOD_CLASSES = [
  "restaurant",
  "cafe",
  "bar",
  "fast_food",
  "bakery",
  "ice_cream",
  "beer",
  "alcohol_shop",
];

const SHOPPING_CLASSES = [
  "shop",
  "grocery",
  "clothing_store",
  "supermarket",
  "department_store",
  "mall",
  "jewelry",
  "shoes",
  "books",
  "convenience",
  "hardware",
  "furniture",
];

const CULTURE_CLASSES = [
  "museum",
  "gallery",
  "art_gallery",
  "attraction",
  "castle",
  "monument",
  "theatre",
  "library",
  "park",
  "garden",
  "zoo",
  "place_of_worship",
  "cinema",
];

const POI_RANK_FILTERS: Record<string, [number, number | null]> = {
  poi_r20: [20, null],
  poi_r7: [7, 20],
  poi_r1: [1, 7],
};

function applyLayerToggles(map: maplibregl.Map, toggles: MapLayerToggles) {
  const style = map.getStyle();
  if (!style?.layers) return;

  const allowedClasses: string[] = [];
  if (toggles.food) allowedClasses.push(...FOOD_CLASSES);
  if (toggles.shopping) allowedClasses.push(...SHOPPING_CLASSES);
  if (toggles.culture) allowedClasses.push(...CULTURE_CLASSES);

  for (const layer of style.layers) {
    if (layer.type !== "symbol") continue;
    const id = layer.id;

    try {
      // Transit / Bus stops
      if (id === "poi_transit" || id === "airport") {
        map.setLayoutProperty(
          id,
          "visibility",
          toggles.transit ? "visible" : "none"
        );
        continue;
      }

      // OpenFreeMap POIs (food, shopping, landmarks all live in poi_r1/r7/r20)
      if (id in POI_RANK_FILTERS) {
        if (allowedClasses.length === 0) {
          map.setLayoutProperty(id, "visibility", "none");
        } else {
          const [minRank, maxRank] = POI_RANK_FILTERS[id];
          const conds: unknown[] = [
            ["match", ["geometry-type"], ["MultiPoint", "Point"], true, false],
            [">=", ["get", "rank"], minRank],
            ["match", ["get", "class"], allowedClasses, true, false],
          ];
          if (maxRank !== null) {
            conds.push(["<", ["get", "rank"], maxRank]);
          }
          map.setFilter(id, ["all", ...conds] as maplibregl.FilterSpecification);
          map.setLayoutProperty(id, "visibility", "visible");
        }
        continue;
      }

      // Road arrows stay subtle with street labels
      if (id.startsWith("road_one_way")) {
        map.setLayoutProperty(
          id,
          "visibility",
          toggles.streetLabels ? "visible" : "none"
        );
        continue;
      }

      // Street names, place names, water names
      map.setLayoutProperty(
        id,
        "visibility",
        toggles.streetLabels ? "visible" : "none"
      );
    } catch {
      // Skip non-toggleable layers silently
    }
  }
}

export function MapCanvas({
  center,
  userLocation,
  droppedPin,
  places,
  wanderPlaces,
  selectedPlaceId,
  layers,
  onSelectPlace,
  onViewportChange,
  onMapClickCoord,
  onClearDroppedPin,
  flyToRequest,
  resetNorthSeq,
  itineraryStops = [],
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const userMarkerRef = useRef<maplibregl.Marker | null>(null);
  const droppedMarkerRef = useRef<maplibregl.Marker | null>(null);
  const routeMarkersRef = useRef<maplibregl.Marker[]>([]);
  const [showLabels, setShowLabels] = useState(false);

  const onSelectRef = useRef(onSelectPlace);
  const onViewportRef = useRef(onViewportChange);
  const onMapClickRef = useRef(onMapClickCoord);
  const onClearDroppedPinRef = useRef(onClearDroppedPin);
  const layersRef = useRef(layers);

  onSelectRef.current = onSelectPlace;
  onViewportRef.current = onViewportChange;
  onMapClickRef.current = onMapClickCoord;
  layersRef.current = layers;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE_URL,
      center: [center.lng, center.lat],
      zoom: 13.8,
      attributionControl: false,
    });

    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "bottom-right"
    );

    const emitViewport = () => {
      const c = map.getCenter();
      const b = map.getBounds();
      const ne = b.getNorthEast();
      const radiusMeters = Math.min(
        12000,
        Math.max(250, Math.round(haversineMeters(c.lat, c.lng, ne.lat, ne.lng) * 0.72))
      );
      onViewportRef.current({
        lat: c.lat,
        lng: c.lng,
        zoom: map.getZoom(),
        radiusMeters,
      });
    };

    map.on("load", () => {
      applyLayerToggles(map, layersRef.current);
      emitViewport();
    });

    map.on("zoom", () => {
      const z = map.getZoom();
      setShowLabels((prev) => {
        const next = z >= LABEL_ZOOM_THRESHOLD;
        return prev === next ? prev : next;
      });
    });

    map.on("moveend", emitViewport);

    map.on("click", (e) => {
      const target = e.originalEvent.target as HTMLElement | null;
      if (target?.closest(".wander-pin")) return;
      onMapClickRef.current({ lat: e.lngLat.lat, lng: e.lngLat.lng });
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (map.isStyleLoaded()) {
      applyLayerToggles(map, layers);
    }
  }, [layers]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !flyToRequest) return;
    map.flyTo({
      center: [flyToRequest.lng, flyToRequest.lat],
      zoom: flyToRequest.zoom ?? map.getZoom(),
      essential: true,
      duration: 850,
    });
  }, [flyToRequest]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !resetNorthSeq) return;
    map.easeTo({ bearing: 0, pitch: 0, duration: 500 });
  }, [resetNorthSeq]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!userLocation) {
      userMarkerRef.current?.remove();
      userMarkerRef.current = null;
      return;
    }

    if (!userMarkerRef.current) {
      const el = document.createElement("div");
      el.className = "wander-pulse";
      el.style.width = "16px";
      el.style.height = "16px";
      el.style.borderRadius = "9999px";
      el.style.backgroundColor = "#EAB308";
      el.style.border = "3px solid #FFFFFF";
      userMarkerRef.current = new maplibregl.Marker({ element: el })
        .setLngLat([userLocation.lng, userLocation.lat])
        .addTo(map);
    } else {
      userMarkerRef.current.setLngLat([userLocation.lng, userLocation.lat]);
    }
  }, [userLocation]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!droppedPin) {
      droppedMarkerRef.current?.remove();
      droppedMarkerRef.current = null;
      return;
    }

    if (!droppedMarkerRef.current) {
      const el = document.createElement("div");
      el.setAttribute("aria-label", "Dropped explorer pin");

      const inner = document.createElement("div");
      inner.style.position = "relative";
      inner.style.width = "30px";
      inner.style.height = "30px";
      inner.style.borderRadius = "9999px";
      inner.style.backgroundColor = "#B85032";
      inner.style.border = "2.5px solid #FFFFFF";
      inner.style.boxShadow = "0 6px 18px rgba(31,28,24,0.34)";
      inner.style.display = "flex";
      inner.style.alignItems = "center";
      inner.style.justifyContent = "center";
      inner.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="4"/><path d="M5.5 21a6.5 6.5 0 0 1 13 0"/></svg>';

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.setAttribute("aria-label", "Clear pin");
      closeBtn.title = "Clear pin";
      closeBtn.style.position = "absolute";
      closeBtn.style.top = "-9px";
      closeBtn.style.right = "-9px";
      closeBtn.style.width = "18px";
      closeBtn.style.height = "18px";
      closeBtn.style.borderRadius = "9999px";
      closeBtn.style.backgroundColor = "#1F1C18";
      closeBtn.style.color = "#FAF7F2";
      closeBtn.style.border = "1.5px solid #FFFFFF";
      closeBtn.style.boxShadow = "0 2px 6px rgba(31,28,24,0.35)";
      closeBtn.style.display = "flex";
      closeBtn.style.alignItems = "center";
      closeBtn.style.justifyContent = "center";
      closeBtn.style.cursor = "pointer";
      closeBtn.style.padding = "0";
      closeBtn.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
      closeBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        onClearDroppedPinRef.current?.();
      });

      inner.appendChild(closeBtn);
      el.appendChild(inner);

      droppedMarkerRef.current = new maplibregl.Marker({
        element: el,
        anchor: "bottom",
      })
        .setLngLat([droppedPin.lng, droppedPin.lat])
        .addTo(map);
    } else {
      droppedMarkerRef.current.setLngLat([droppedPin.lng, droppedPin.lat]);
    }
  }, [droppedPin]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const allPins = itineraryStops.length > 0 ? [] : [...places, ...wanderPlaces];

    for (const place of allPins) {
      const meta = CATEGORY_META[place.category];
      const isSelected = place.id === selectedPlaceId;

      const el = document.createElement("button");
      el.type = "button";
      el.className = "wander-pin";
      el.setAttribute("aria-label", `${place.name} (${meta.label})`);
      el.style.display = "flex";
      el.style.alignItems = "center";
      el.style.justifyContent = "center";
      el.style.borderRadius = "9999px";
      el.style.color = "#FFFFFF";
      el.style.zIndex = isSelected ? "18" : "4";

      if (isSelected) {
        el.style.gap = "5px";
        el.style.padding = "5px 11px";
        el.style.border = "2px solid #FFFFFF";
        el.style.backgroundColor = "#1F1C18";
        el.style.fontSize = "11px";
        el.style.fontWeight = "600";
        el.style.letterSpacing = "0.01em";
        el.style.boxShadow = "0 8px 22px rgba(31,28,24,0.34)";
        el.style.whiteSpace = "nowrap";
        el.style.maxWidth = "190px";

        const dot = document.createElement("span");
        dot.style.width = "6px";
        dot.style.height = "6px";
        dot.style.borderRadius = "9999px";
        dot.style.flexShrink = "0";
        dot.style.backgroundColor = meta.color;

        const label = document.createElement("span");
        label.textContent =
          place.name.length > 26 ? place.name.slice(0, 25) + "…" : place.name;
        label.style.overflow = "hidden";
        label.style.textOverflow = "ellipsis";

        el.appendChild(dot);
        el.appendChild(label);
      } else {
        // Large invisible 38px touch target so mobile taps hit the dot instead of dropping a pin
        el.style.width = "38px";
        el.style.height = "38px";
        el.style.padding = "0";
        el.style.border = "none";
        el.style.backgroundColor = "transparent";
        el.style.touchAction = "manipulation";

        const dotInner = document.createElement("span");
        dotInner.style.display = "block";
        dotInner.style.width = "13px";
        dotInner.style.height = "13px";
        dotInner.style.borderRadius = "9999px";
        dotInner.style.border = "2px solid #FFFFFF";
        dotInner.style.backgroundColor = meta.color;
        dotInner.style.boxShadow = "0 2px 6px rgba(31,28,24,0.28)";
        dotInner.style.pointerEvents = "none";
        el.appendChild(dotInner);

        const tip = document.createElement("span");
        tip.className = "wander-dot-label";
        tip.textContent = place.name;
        el.appendChild(tip);
      }

      el.addEventListener("click", (evt) => {
        evt.stopPropagation();
        onSelectRef.current(place);
      });

      const marker = new maplibregl.Marker({
        element: el,
        anchor: isSelected ? "bottom" : "center",
      })
        .setLngLat([place.lng, place.lat])
        .addTo(map);

      markersRef.current.push(marker);
    }  }, [places, wanderPlaces, selectedPlaceId, itineraryStops]);

  // Highlight itinerary stops on the map (no connecting line — numbered badge + place name, clickable)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Ensure any previous route line layer/source is removed
    try {
      if (map.getLayer("wander-itinerary-route-line")) {
        map.removeLayer("wander-itinerary-route-line");
      }
      if (map.getSource("wander-itinerary-route")) {
        map.removeSource("wander-itinerary-route");
      }
    } catch {
      // Ignore if style is still loading
    }

    routeMarkersRef.current.forEach((m) => m.remove());
    routeMarkersRef.current = [];

    for (const stop of itineraryStops) {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "wander-pin";
      el.setAttribute("aria-label", `Stop ${stop.order}: ${stop.name}`);
      el.style.display = "flex";
      el.style.alignItems = "center";
      el.style.gap = "6px";
      el.style.padding = "3px 10px 3px 3px";
      el.style.borderRadius = "9999px";
      el.style.backgroundColor = "#FFFFFF";
      el.style.border = `2px solid ${stop.color}`;
      el.style.boxShadow = "0 4px 14px rgba(31,28,24,0.22)";
      el.style.zIndex = "18";
      el.style.whiteSpace = "nowrap";

      const badge = document.createElement("span");
      badge.style.width = "20px";
      badge.style.height = "20px";
      badge.style.borderRadius = "9999px";
      badge.style.backgroundColor = stop.color;
      badge.style.color = "#FFFFFF";
      badge.style.fontSize = "11px";
      badge.style.fontWeight = "700";
      badge.style.display = "flex";
      badge.style.alignItems = "center";
      badge.style.justifyContent = "center";
      badge.style.flexShrink = "0";
      badge.textContent = String(stop.order);

      const label = document.createElement("span");
      label.style.fontSize = "11px";
      label.style.fontWeight = "600";
      label.style.color = "#1F1C18";
      label.textContent =
        stop.name.length > 24 ? stop.name.slice(0, 23) + "…" : stop.name;

      el.appendChild(badge);
      el.appendChild(label);

      el.addEventListener("click", (evt) => {
        evt.stopPropagation();
        const match = places.find((p) => p.id === stop.id);
        if (match) onSelectRef.current(match);
      });

      const marker = new maplibregl.Marker({ element: el, anchor: "left" })
        .setLngLat([stop.lng, stop.lat])
        .addTo(map);
      routeMarkersRef.current.push(marker);
    }
  }, [itineraryStops, places]);
  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      aria-label="Interactive cultural map"
    />
  );
}