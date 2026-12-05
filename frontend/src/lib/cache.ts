import { get, set } from 'idb-keyval'
import type { Activity, LatLon } from '../types'
import { roundPosition } from './geo'

/** Every activity ever received, stored on the device (IndexedDB). */
export interface ActivityCache {
  activities: Record<string, Activity>
  lastSync: number | null
  lastCenter: LatLon | null
}

const KEY = 'reach.activities.v1'

export const emptyCache = (): ActivityCache => ({ activities: {}, lastSync: null, lastCenter: null })

export async function loadCache(): Promise<ActivityCache> {
  try {
    return (await get<ActivityCache>(KEY)) ?? emptyCache()
  } catch {
    return emptyCache() // IndexedDB unavailable (private browsing…): memory only
  }
}

export async function saveCache(cache: ActivityCache): Promise<void> {
  try {
    await set(KEY, cache)
  } catch (error) {
    console.warn('Cache IndexedDB indisponible', error)
  }
}

/** Upsert by id: no duplicates, areas already visited stay available offline. */
export function mergeActivities(cache: ActivityCache, fresh: Activity[], center: LatLon): ActivityCache {
  const activities = { ...cache.activities }
  for (const activity of fresh) activities[activity.id] = activity
  return { activities, lastSync: Date.now(), lastCenter: roundPosition(center) }
}
