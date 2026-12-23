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
  return Math.min(4000, Math.max(200, Math.round(n)));
}
