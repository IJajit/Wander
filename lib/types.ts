export type PlaceCategory =
  | "history"
  | "food"
  | "art"
  | "museums"
  | "parks"
  | "aperitivo"
  | "hidden";

export interface MapLayerToggles {
  streetLabels: boolean;
  transit: boolean;
  shopping: boolean;
  food: boolean;
  culture: boolean;
}

export interface Neighborhood {
  id: string;
  name: string;
  tagline: string;
  center: [number, number]; // [lng, lat]
  description: string;
  localTip: string;
}

export interface Place {
  id: string;
  name: string;
  category: PlaceCategory;
  neighborhood: string;
  lat: number;
  lng: number;
  shortBrief: string;
  history: string;
  culturalNote: string;
  address?: string;
  hours?: string;
  website?: string;
  bestTime?: string;
  source: "curated" | "wander" | "osm" | "wikipedia";
  wikiTitle?: string;
  imageUrl?: string;
  distanceMeters?: number;
}

export interface SavedEntry {
  place: Place;
  note: string;
  savedAt: string;
  day?: number;
}

export interface WanderResult {
  center: { lat: number; lng: number };
  areaSummary: string;
  mode: "gemini" | "open-data";
  discoveries: Place[];
  generatedAt: string;
}

export interface SearchSuggestion {
  id: string;
  title: string;
  subtitle: string;
  lat: number;
  lng: number;
  source: "curated" | "photon";
  place?: Place;
}

export const CATEGORY_META: Record<
  PlaceCategory,
  { label: string; color: string; bg: string }
> = {
  history: { label: "History", color: "#B85032", bg: "#FBECE7" },
  food: { label: "Local Food", color: "#2F6F4E", bg: "#E7F3EC" },
  art: { label: "Art & Design", color: "#2C5282", bg: "#E7EFF7" },
  museums: { label: "Museums", color: "#5B4B8A", bg: "#EFEBF7" },
  parks: { label: "Parks & Gardens", color: "#3D7A4F", bg: "#E8F4EC" },
  aperitivo: { label: "Aperitivo", color: "#9C6B1F", bg: "#F8F0E1" },
  hidden: { label: "Hidden Corners", color: "#6B4E71", bg: "#F1ECF3" },
};