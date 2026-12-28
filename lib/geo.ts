export const MILAN_CENTER = { lat: 45.4642, lng: 9.19 } as const;

export const MILAN_BOUNDS = {
  minLat: 45.38,
  maxLat: 45.54,
  minLng: 9.05,
  maxLng: 9.3,
} as const;

export function isValidLatLng(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export function isInMilan(lat: number, lng: number): boolean {
  return (
    lat >= MILAN_BOUNDS.minLat &&
    lat <= MILAN_BOUNDS.maxLat &&
    lng >= MILAN_BOUNDS.minLng &&
    lng <= MILAN_BOUNDS.maxLng
  );
}

export function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function formatDistance(meters?: number): string {
  if (meters === undefined || !Number.isFinite(meters)) return "";
  if (meters < 1000) {
    const mins = Math.max(1, Math.round(meters / 80));
    return `${meters} m · ${mins} min walk`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

export function clampRadius(value: unknown, fallback = 650): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(12000, Math.max(200, Math.round(n)));
}

export function normalizePlaceName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s*\((?:milan|milano|italy)\)\s*$/g, "")
    .replace(/,\s*(?:milan|milano|italy)\s*$/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(?:dei|degli|della|delle|del|di|da|la|le|lo|il|gli|al|alla|all|alle|in|su|e|ed|the|of)\b/g, " ").replace(/\b(giardin)[io]\b/g, "$1").replace(/\b(parc)(?:o|hi)\b/g, "$1").replace(/\b(palazz)[io]\b/g, "$1").replace(/\b(muse)[io]\b/g, "$1").replace(/\b(chies)[ae]\b/g, "$1").replace(/\b(vill)[ae]\b/g, "$1").replace(/\b(piazz)[ae]\b/g, "$1").replace(/\b(torr)[ei]\b/g, "$1").replace(/\b(port)[ae]\b/g, "$1").replace(/\b(basilic)(?:a|he)\b/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function hasStrongTokenOverlap(a: string, b: string): boolean {
  const ta = a.split(" ").filter((t) => t.length >= 3);
  const tb = b.split(" ").filter((t) => t.length >= 3);
  if (ta.length < 2 || tb.length < 2) return false;
  const setA = new Set(ta);
  const setB = new Set(tb);
  let shared = 0;
  for (const t of setA) if (setB.has(t)) shared++;
  const smaller = Math.min(setA.size, setB.size);
  return shared >= 2 && shared / smaller >= 0.75;
}

function extractStreetNumbers(name: string): string {
  const m = name.match(/\b\d+[a-z]?(?:\s*[/-]\s*\d+[a-z]?)*/gi);
  return m ? m.map((s) => s.replace(/\s+/g, "").toLowerCase()).join(",") : "";
}

export function dedupePlaces<
  T extends { name: string; lat: number; lng: number; source: string; wikiTitle?: string }
>(places: T[]): T[] {
  const rank = (s: string) => (s === "curated" ? 3 : s === "wikipedia" ? 2 : 1);
  const kept: T[] = [];

  for (const p of places) {
    const norm = normalizePlaceName(p.name);
    const nums = extractStreetNumbers(p.name);
    if (!norm) continue;
    const wikiNorm = p.wikiTitle ? normalizePlaceName(p.wikiTitle) : "";

    const dupIdx = kept.findIndex((existing) => {
      const eNorm = normalizePlaceName(existing.name);
      if (eNorm === norm) return true;

      const eWikiNorm = existing.wikiTitle ? normalizePlaceName(existing.wikiTitle) : "";
      if (wikiNorm && (wikiNorm === eNorm || (eWikiNorm && wikiNorm === eWikiNorm))) {
        return true;
      }
      if (eWikiNorm && eWikiNorm === norm) return true;

      const eNums = extractStreetNumbers(existing.name);
      if (nums && eNums && nums !== eNums) return false;
      const dist = haversineMeters(existing.lat, existing.lng, p.lat, p.lng);
      if (dist < 260) {
        if (eNorm.includes(norm) || norm.includes(eNorm)) return true;
        if (hasStrongTokenOverlap(eNorm, norm)) return true;
        if (wikiNorm && hasStrongTokenOverlap(eNorm, wikiNorm)) return true;
        if (eWikiNorm && hasStrongTokenOverlap(eWikiNorm, norm)) return true;
      }
      return false;
    });

    if (dupIdx === -1) {
      kept.push(p);
    } else if (rank(p.source) > rank(kept[dupIdx].source)) {
      kept[dupIdx] = p;
    }
  }

  return kept;
}