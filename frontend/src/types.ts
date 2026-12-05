export interface Activity {
  id: string
  name: string | null
  category: string
  lat: number
  lon: number
  distance_m: number
  opening_hours: string | null
  fee: boolean | null
  indoor: boolean | null
}

export interface ActivityList {
  count: number
  activities: Activity[]
}

export interface LatLon {
  lat: number
  lon: number
}

/** Activity with its distance computed client-side (works offline too). */
export interface NearbyActivity extends Activity {
  distance: number
}
