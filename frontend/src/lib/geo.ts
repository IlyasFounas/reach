import type { LatLon } from '../types'

const EARTH_RADIUS_M = 6_371_000
const toRad = (deg: number) => (deg * Math.PI) / 180

/** Great-circle distance in meters (haversine). */
export function haversine(a: LatLon, b: LatLon): number {
  const dLat = toRad(b.lat - a.lat)
  const dLon = toRad(b.lon - a.lon)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h))
}

/** 3 decimals ≈ 100 m: the position appears in the URL, so in the server logs. */
export const roundCoord = (value: number) => Number(value.toFixed(3))

export const roundPosition = (p: LatLon): LatLon => ({ lat: roundCoord(p.lat), lon: roundCoord(p.lon) })
