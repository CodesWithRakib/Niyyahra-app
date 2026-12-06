export interface CityGazetteerEntry {
  readonly name: string;
  readonly countryCode: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly ianaTimezone: string;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Performs fast offline city search across a trimmed GeoNames `cities15000` (CC BY 4.0) list.
 */
export function searchCities(
  cities: readonly CityGazetteerEntry[],
  query: string,
  limit = 20
): CityGazetteerEntry[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return cities.slice(0, limit);
  }

  const startsWith: CityGazetteerEntry[] = [];
  const contains: CityGazetteerEntry[] = [];

  for (const city of cities) {
    const nameLower = city.name.toLowerCase();
    const countryLower = city.countryCode.toLowerCase();
    if (nameLower.startsWith(normalized)) {
      startsWith.push(city);
    } else if (nameLower.includes(normalized) || countryLower === normalized) {
      contains.push(city);
    }
    if (startsWith.length >= limit) {
      break;
    }
  }

  return [...startsWith, ...contains].slice(0, limit);
}

/**
 * Offline reverse-geocoder: resolves device coordinates to the nearest city
 * in the bundled gazetteer without requiring network access (`SCR-04`).
 */
export function findNearestCity(
  cities: readonly CityGazetteerEntry[],
  latitude: number,
  longitude: number
): CityGazetteerEntry | null {
  if (cities.length === 0) {
    return null;
  }

  let best: CityGazetteerEntry | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const city of cities) {
    const dist = haversineKm(latitude, longitude, city.latitude, city.longitude);
    if (dist < bestDistance) {
      bestDistance = dist;
      best = city;
    }
  }

  return best;
}
