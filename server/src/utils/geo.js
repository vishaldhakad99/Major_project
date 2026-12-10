const EARTH_RADIUS_M = 6371000;

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Haversine distance in meters between two GeoJSON [lng, lat] coordinate pairs.
 */
export function distanceMeters(coordsA, coordsB) {
  if (!Array.isArray(coordsA) || !Array.isArray(coordsB)) return Infinity;
  const [lng1, lat1] = coordsA;
  const [lng2, lat2] = coordsB;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Sanitize and construct GeoJSON Point from lat/lng or GeoJSON object.
 */
export function parseGeoPoint(input, fallback = [77.4126, 23.2599]) {
  if (
    input &&
    typeof input === 'object' &&
    Array.isArray(input.coordinates) &&
    input.coordinates.length === 2
  ) {
    const lng = Number(input.coordinates[0]);
    const lat = Number(input.coordinates[1]);
    if (Number.isFinite(lng) && Number.isFinite(lat)) {
      return { type: 'Point', coordinates: [lng, lat] };
    }
  }
  if (input && input.lng !== undefined && input.lat !== undefined) {
    const lng = Number(input.lng);
    const lat = Number(input.lat);
    if (Number.isFinite(lng) && Number.isFinite(lat)) {
      return { type: 'Point', coordinates: [lng, lat] };
    }
  }
  return { type: 'Point', coordinates: fallback };
}

/**
 * Escape CSV cell to prevent spreadsheet formula injection (=, +, -, @, \t, \r).
 */
export function csvEscape(value) {
  const str = value === null || value === undefined ? '' : String(value);
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}
