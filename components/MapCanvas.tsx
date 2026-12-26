"use client";

import { useEffect, useRef } from "react";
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
  flyToRequest: { lat: number; lng: number; zoom?: number; seq: number } | null;
  resetNorthSeq?: number;
  itineraryStops?: Array<{ order: number; id: string; lat: number; lng: number; color: string; name: string }>;
}

const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";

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
  flyToRequest,
  resetNorthSeq,
  itineraryStops = [],
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const selectedMarkerRef = useRef<maplibregl.Marker | null>(null);
  const hoverPopupRef = useRef<maplibregl.Popup | null>(null);
  const placesByIdRef = useRef<Map<string, Place>>(new Map());
  const pendingGeoJsonRef = useRef<GeoJSON.FeatureCollection<GeoJSON.Point>>({ type: "FeatureCollection", features: [] });
  const userMarkerRef = useRef<maplibregl.Marker | null>(null);
  const droppedMarkerRef = useRef<maplibregl.Marker | null>(null);
  const routeMarkersRef = useRef<maplibregl.Marker[]>([]);

  const onSelectRef = useRef(onSelectPlace);
  const onViewportRef = useRef(onViewportChange);
  const onMapClickRef = useRef(onMapClickCoord);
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
      refreshExpiredTiles: false,
    });

    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "bottom-right"
    );

    const hoverPopup = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 12,
      className: "wander-hover-popup",
    });
    hoverPopupRef.current = hoverPopup;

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

    const ensurePlaceLayers = () => {
      if (map.getSource("wander-places-src")) return;
      map.addSource("wander-places-src", {
        type: "geojson",
        data: pendingGeoJsonRef.current,
      });
      map.addLayer({
        id: "wander-places-dots",
        type: "circle",
        source: "wander-places-src",
        paint: {
          "circle-radius": 6.5,
          "circle-color": ["get", "color"],
          "circle-stroke-width": 2,
          "circle-stroke-color": "#FFFFFF",
        },
      });
      // Wide invisible 38px-diameter touch target on GPU — zero DOM overhead & silky mobile pans
      map.addLayer({
        id: "wander-places-hit",
        type: "circle",
        source: "wander-places-src",
        paint: {
          "circle-radius": 19,
          "circle-opacity": 0,
          "circle-stroke-opacity": 0,
        },
      });

      map.on("mousemove", "wander-places-hit", (e) => {
        if (!e.features?.length) return;
        const feat = e.features[0];
        const coords = (feat.geometry as GeoJSON.Point).coordinates as [number, number];
        const name = String(feat.properties?.name ?? "");
        if (!name) return;
        map.getCanvas().style.cursor = "pointer";
        hoverPopup.setLngLat(coords).setText(name).addTo(map);
      });

      map.on("mouseleave", "wander-places-hit", () => {
        map.getCanvas().style.cursor = "";
        hoverPopup.remove();
      });
    };

    map.on("load", () => {
      applyLayerToggles(map, layersRef.current);
      ensurePlaceLayers();
      emitViewport();
    });

    map.on("moveend", emitViewport);

    map.on("click", (e) => {
      const target = e.originalEvent.target as HTMLElement | null;
      if (target?.closest(".wander-pin")) return;

      if (map.getLayer("wander-places-hit")) {
        const hits = map.queryRenderedFeatures(e.point, { layers: ["wander-places-hit"] });
        if (hits.length > 0) {
          // Pick the closest dot to the user's finger when two dots sit near each other
          let bestId = "";
          let bestDist = Infinity;
          for (const h of hits) {
            const id = String(h.properties?.id ?? "");
            const place = placesByIdRef.current.get(id);
            if (!place) continue;
            const d = haversineMeters(e.lngLat.lat, e.lngLat.lng, place.lat, place.lng);
            if (d < bestDist) {
              bestDist = d;
              bestId = id;
            }
          }
          const picked = placesByIdRef.current.get(bestId);
          if (picked) {
            hoverPopup.remove();
            onSelectRef.current(picked);
            return;
          }
        }
      }

      onMapClickRef.current({ lat: e.lngLat.lat, lng: e.lngLat.lng });
    });

    mapRef.current = map;

    return () => {
      hoverPopup.remove();
      hoverPopupRef.current = null;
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
      el.style.width = "30px";
      el.style.height = "30px";
      el.style.borderRadius = "9999px";
      el.style.backgroundColor = "#B85032";
      el.style.border = "2.5px solid #FFFFFF";
      el.style.boxShadow = "0 6px 18px rgba(31,28,24,0.34)";
      el.style.display = "flex";
      el.style.alignItems = "center";
      el.style.justifyContent = "center";
      el.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="4"/><path d="M5.5 21a6.5 6.5 0 0 1 13 0"/></svg>';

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

    const allPins = itineraryStops.length > 0 ? [] : [...places, ...wanderPlaces];
    const byId = new Map<string, Place>();
    const features: GeoJSON.Feature<GeoJSON.Point>[] = [];
    let selectedPlace: Place | null = null;

    for (const place of allPins) {
      byId.set(place.id, place);
      if (place.id === selectedPlaceId) {
        selectedPlace = place;
        continue;
      }
      const meta = CATEGORY_META[place.category];
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [place.lng, place.lat] },
        properties: { id: place.id, name: place.name, color: meta.color },
      });
    }

    placesByIdRef.current = byId;
    const fc: GeoJSON.FeatureCollection<GeoJSON.Point> = { type: "FeatureCollection", features };
    pendingGeoJsonRef.current = fc;

    const src = map.getSource("wander-places-src") as maplibregl.GeoJSONSource | undefined;
    if (src) {
      src.setData(fc);
    }

    // Only keep ONE HTML marker for the currently selected place pill
    selectedMarkerRef.current?.remove();
    selectedMarkerRef.current = null;

    if (selectedPlace) {
      const place = selectedPlace;
      const meta = CATEGORY_META[place.category];
      const el = document.createElement("button");
      el.type = "button";
      el.className = "wander-pin";
      el.setAttribute("aria-label", `${place.name} (${meta.label})`);
      el.style.display = "flex";
      el.style.alignItems = "center";
      el.style.justifyContent = "center";
      el.style.gap = "5px";
      el.style.padding = "5px 11px";
      el.style.borderRadius = "9999px";
      el.style.border = "2px solid #FFFFFF";
      el.style.backgroundColor = "#1F1C18";
      el.style.color = "#FFFFFF";
      el.style.fontSize = "11px";
      el.style.fontWeight = "600";
      el.style.letterSpacing = "0.01em";
      el.style.boxShadow = "0 8px 22px rgba(31,28,24,0.34)";
      el.style.whiteSpace = "nowrap";
      el.style.maxWidth = "190px";
      el.style.zIndex = "18";

      const dot = document.createElement("span");
      dot.style.width = "6px";
      dot.style.height = "6px";
      dot.style.borderRadius = "9999px";
      dot.style.flexShrink = "0";
      dot.style.backgroundColor = meta.color;

      const label = document.createElement("span");
      label.textContent = place.name.length > 26 ? place.name.slice(0, 25) + "…" : place.name;
      label.style.overflow = "hidden";
      label.style.textOverflow = "ellipsis";

      el.appendChild(dot);
      el.appendChild(label);
      el.addEventListener("click", (evt) => {
        evt.stopPropagation();
        onSelectRef.current(place);
      });

      selectedMarkerRef.current = new maplibregl.Marker({ element: el, anchor: "bottom" })
        .setLngLat([place.lng, place.lat])
        .addTo(map);
    }
  }, [places, wanderPlaces, selectedPlaceId, itineraryStops]);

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