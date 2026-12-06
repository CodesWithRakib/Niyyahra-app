import geomagnetism from "geomagnetism";

export const KAABA_COORDINATES = {
  latitude: 21.4225,
  longitude: 39.8262,
} as const;

export type CardinalDirection = "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW";

export interface QiblaBearingResult {
  readonly bearingDegrees: number;
  readonly cardinal: CardinalDirection;
  readonly distanceKm: number;
}

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDegrees(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Computes great-circle forward azimuth and distance to the Kaaba in Makkah.
 */
export function calculateQiblaBearing(
  latitude: number,
  longitude: number
): QiblaBearingResult {
  const phi1 = toRadians(latitude);
  const phi2 = toRadians(KAABA_COORDINATES.latitude);
  const deltaLambda = toRadians(KAABA_COORDINATES.longitude - longitude);

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);

  const rawDeg = toDegrees(Math.atan2(y, x));
  const bearingDegrees = Number((((rawDeg % 360) + 360) % 360).toFixed(1));

  // Great-circle Haversine distance in km (mean Earth radius = 6371 km)
  const dPhi = phi2 - phi1;
  const a =
    Math.sin(dPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) ** 2;
  const distanceKm = Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));

  const cardinals: readonly CardinalDirection[] = [
    "N",
    "NE",
    "E",
    "SE",
    "S",
    "SW",
    "W",
    "NW",
  ];
  const cardinalIndex = Math.round(bearingDegrees / 45) % 8;
  const cardinal = cardinals[cardinalIndex] ?? "N";

  return {
    bearingDegrees,
    cardinal,
    distanceKm,
  };
}

/**
 * Computes World Magnetic Model declination (degrees East positive, West negative)
 * so magnetometer compass headings can be corrected to True North (`SCR-12`).
 */
export function getMagneticDeclination(
  latitude: number,
  longitude: number,
  date: Date = new Date()
): number {
  const model = geomagnetism.model(date);
  const info = model.point([latitude, longitude]);
  return Number(info.decl.toFixed(2));
}

/**
 * Converts a raw magnetic compass heading to True North heading.
 */
export function magneticToTrueHeading(
  magneticHeadingDegrees: number,
  declinationDegrees: number
): number {
  return (((magneticHeadingDegrees + declinationDegrees) % 360) + 360) % 360;
}
