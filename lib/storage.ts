import type { Place, SavedEntry } from "./types";

const STORAGE_KEY = "wander.milan.journal.v1";

export function loadJournal(): SavedEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveJournal(entries: SavedEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function upsertSavedPlace(
  entries: SavedEntry[],
  place: Place,
  note?: string,
  day?: number
): SavedEntry[] {
  const existing = entries.find((e) => e.place.id === place.id);
  if (existing) {
    return entries.map((e) =>
      e.place.id === place.id
        ? {
            ...e,
            place,
            note: note !== undefined ? note : e.note,
            day: day !== undefined ? day : e.day,
          }
        : e
    );
  }
  return [
    ...entries,
    {
      place,
      note: note ?? "",
      savedAt: new Date().toISOString(),
      day,
    },
  ];
}

export function removeSavedPlace(
  entries: SavedEntry[],
  placeId: string
): SavedEntry[] {
  return entries.filter((e) => e.place.id !== placeId);
}

export function moveSavedPlace(
  entries: SavedEntry[],
  index: number,
  direction: -1 | 1
): SavedEntry[] {
  const target = index + direction;
  if (target < 0 || target >= entries.length) return entries;
  const copy = [...entries];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}
