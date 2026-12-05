import { useEffect, useState } from 'react'
import type { LatLon } from '../types'

export type GeoStatus = 'pending' | 'ok' | 'denied' | 'unavailable'

export interface GeoState {
  status: GeoStatus
  position: LatLon | null
  accuracy: number | null
}

const supported = () => typeof navigator !== 'undefined' && 'geolocation' in navigator

export function useGeolocation(): GeoState {
  const [state, setState] = useState<GeoState>(() => ({
    status: supported() ? 'pending' : 'unavailable',
    position: null,
    accuracy: null,
  }))

  useEffect(() => {
    if (!supported()) return
    const id = navigator.geolocation.watchPosition(
      (p) =>
        setState({
          status: 'ok',
          position: { lat: p.coords.latitude, lon: p.coords.longitude },
          accuracy: p.coords.accuracy,
        }),
      (error) =>
        setState((s) => ({
          ...s,
          status: error.code === error.PERMISSION_DENIED ? 'denied' : s.position ? 'ok' : 'unavailable',
        })),
      { enableHighAccuracy: true, maximumAge: 30_000, timeout: 20_000 },
    )
    return () => navigator.geolocation.clearWatch(id)
  }, [])

  return state
}
