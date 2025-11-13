export const FENCE_CENTER = { lat: 18.534810, lon: 73.810856 };
export const FENCE_RADIUS_M = 15;

export function toRad(v) {
  return (v * Math.PI) / 180;
}

export function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371000; // meters
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
