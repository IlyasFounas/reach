import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ApiError, fetchActivities } from '../lib/api'
import { type ActivityCache, emptyCache, loadCache, mergeActivities, saveCache } from '../lib/cache'
import { haversine } from '../lib/geo'
import type { LatLon, NearbyActivity } from '../types'

export type SyncState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'live' }
  | { kind: 'offline'; message: string }

interface LastRequest {
  center: LatLon
  radius: number
  refreshKey: number
  token: string
}

/**
 * Display always comes from the local cache (filled by the API when the network is up),
 * so the app behaves the same online and offline.
 */
export function useActivities(
  position: LatLon | null,
  radius: number,
  token: string | null,
  onUnauthorized: () => void,
) {
  const [cache, setCache] = useState<ActivityCache | null>(null)
  const [sync, setSync] = useState<SyncState>({ kind: 'idle' })
  const [refreshKey, setRefreshKey] = useState(0)
  const lastRequest = useRef<LastRequest | null>(null)
  const inflight = useRef<AbortController | null>(null)
  const dirty = useRef(false)
  const onUnauthorizedRef = useRef(onUnauthorized)
  useEffect(() => {
    onUnauthorizedRef.current = onUnauthorized
  })

  useEffect(() => {
    let alive = true
    loadCache().then((loaded) => alive && setCache(loaded))
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (cache && dirty.current) {
      dirty.current = false
      void saveCache(cache)
    }
  }, [cache])

  useEffect(() => {
    const retry = () => setRefreshKey((k) => k + 1)
    window.addEventListener('online', retry)
    return () => {
      window.removeEventListener('online', retry)
      inflight.current?.abort()
      lastRequest.current = null
    }
  }, [])

  const cacheReady = cache !== null

  useEffect(() => {
    if (!position || !token || !cacheReady) return

    // Do not call the server on every GPS update: only if we moved far enough
    const last = lastRequest.current
    if (
      last &&
      last.radius === radius &&
      last.refreshKey === refreshKey &&
      last.token === token &&
      haversine(last.center, position) < radius / 2
    ) {
      return
    }
    lastRequest.current = { center: position, radius, refreshKey, token }

    inflight.current?.abort()
    const controller = new AbortController()
    inflight.current = controller
    setSync({ kind: 'loading' })

    fetchActivities(position, radius, token, controller.signal)
      .then((fresh) => {
        dirty.current = true
        setCache((prev) => mergeActivities(prev ?? emptyCache(), fresh, position))
        setSync({ kind: 'live' })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === 401) {
          lastRequest.current = null
          setSync({ kind: 'idle' })
          onUnauthorizedRef.current()
          return
        }
        const message = error instanceof ApiError ? error.message : 'Réponse invalide du serveur'
        setSync({ kind: 'offline', message })
      })
  }, [position, radius, token, refreshKey, cacheReady])

  const center = position ?? cache?.lastCenter ?? null

  const nearby = useMemo<NearbyActivity[]>(() => {
    if (!cache || !center) return []
    return Object.values(cache.activities)
      .filter((activity) => activity.name) // unnamed: impossible to identify on site, just noise
      .map((activity) => ({ ...activity, distance: haversine(center, activity) }))
      .filter((activity) => activity.distance <= radius)
      .sort((a, b) => a.distance - b.distance)
  }, [cache, center, radius])

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), [])

  return {
    nearby,
    sync,
    center,
    cacheReady,
    lastSync: cache?.lastSync ?? null,
    refresh,
  }
}
