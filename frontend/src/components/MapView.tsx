import L from 'leaflet'
import { memo, useEffect, useMemo, useRef } from 'react'
import { Circle, MapContainer, Marker, TileLayer, ZoomControl, useMap } from 'react-leaflet'
import { categoryInfo, displayName } from '../lib/categories'
import type { LatLon, NearbyActivity } from '../types'

const DEFAULT_VIEW = { center: [25, 45] as L.LatLngTuple, zoom: 3 }
const DESKTOP = '(min-width: 900px)'

// One Leaflet icon per (category, selected): avoids recreating hundreds of DOM nodes
const iconCache = new Map<string, L.DivIcon>()
function pinIcon(category: string, selected: boolean): L.DivIcon {
  const { emoji, group } = categoryInfo(category)
  const key = `${emoji}|${group}|${selected}`
  let icon = iconCache.get(key)
  if (!icon) {
    icon = L.divIcon({
      className: 'pin-wrap',
      html: `<div class="pin g-${group}${selected ? ' is-selected' : ''}"><span>${emoji}</span></div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 41],
    })
    iconCache.set(key, icon)
  }
  return icon
}

const meIcon = L.divIcon({ className: 'me-wrap', html: '<div class="me"></div>', iconSize: [22, 22], iconAnchor: [11, 11] })

/** Shift so the point lands in the middle of the area NOT covered by the panels. */
function visibleCenterOffset(): L.Point {
  if (window.matchMedia(DESKTOP).matches) {
    const right = document.querySelector('.sidebar')?.getBoundingClientRect().right ?? 0
    return L.point(-right / 2, 0)
  }
  const top = document.querySelector('.chips')?.getBoundingClientRect().bottom ?? 0
  const bottom = document.querySelector('.sheet')?.getBoundingClientRect().top ?? window.innerHeight
  return L.point(0, window.innerHeight / 2 - (top + bottom) / 2)
}

function goTo(map: L.Map, p: LatLon, zoom: number, animate: boolean) {
  const target = map.unproject(map.project([p.lat, p.lon], zoom).add(visibleCenterOffset()), zoom)
  if (animate) map.flyTo(target, zoom, { duration: 0.8 })
  else map.setView(target, zoom)
}

interface ControllerProps {
  user: LatLon | null
  fallback: LatLon | null
  focus: NearbyActivity | null
  recenterKey: number
}

function MapController({ user, fallback, focus, recenterKey }: ControllerProps) {
  const map = useMap()
  const centeredOn = useRef<'none' | 'cache' | 'user'>('none')

  // First centering: last known position (cache) then the real GPS position as soon as we get it
  useEffect(() => {
    if (user && centeredOn.current !== 'user') {
      goTo(map, user, 15, centeredOn.current === 'cache')
      centeredOn.current = 'user'
    } else if (!user && fallback && centeredOn.current === 'none') {
      goTo(map, fallback, 14, false)
      centeredOn.current = 'cache'
    }
  }, [map, user, fallback])

  // Latest values, read by the effects below without re-triggering them
  const userRef = useRef(user)
  const focusRef = useRef(focus)
  useEffect(() => {
    userRef.current = user
    focusRef.current = focus
  })

  useEffect(() => {
    if (recenterKey > 0 && userRef.current) goTo(map, userRef.current, 15, true)
  }, [map, recenterKey])

  const focusId = focus?.id
  useEffect(() => {
    const target = focusRef.current
    if (focusId && target) goTo(map, target, Math.max(map.getZoom(), 16), true)
  }, [map, focusId])

  return null
}

interface MarkerProps {
  activity: NearbyActivity
  selected: boolean
  onSelect: (id: string) => void
}

const ActivityMarker = memo(
  function ActivityMarker({ activity, selected, onSelect }: MarkerProps) {
    const handlers = useMemo(() => ({ click: () => onSelect(activity.id) }), [activity.id, onSelect])
    return (
      <Marker
        position={[activity.lat, activity.lon]}
        icon={pinIcon(activity.category, selected)}
        eventHandlers={handlers}
        zIndexOffset={selected ? 1000 : 0}
        title={displayName(activity)}
      />
    )
  },
  (a, b) => a.activity.id === b.activity.id && a.selected === b.selected && a.onSelect === b.onSelect,
)

interface Props {
  user: LatLon | null
  accuracy: number | null
  center: LatLon | null
  radius: number
  activities: NearbyActivity[]
  selected: NearbyActivity | null
  onSelect: (id: string) => void
  recenterKey: number
}

export function MapView({ user, accuracy, center, radius, activities, selected, onSelect, recenterKey }: Props) {
  return (
    <MapContainer
      className="map"
      center={DEFAULT_VIEW.center}
      zoom={DEFAULT_VIEW.zoom}
      zoomControl={false}
      attributionControl={false}
      worldCopyJump
    >
      {/* Online OSM tiles; the service worker keeps the ones already viewed (no bulk prefetch) */}
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} crossOrigin="anonymous" />
      <ZoomControl position="topright" />
      <MapController user={user} fallback={center} focus={selected} recenterKey={recenterKey} />

      {center && (
        <Circle
          center={[center.lat, center.lon]}
          radius={radius}
          interactive={false}
          pathOptions={{ className: 'radius-ring', color: '#0f766e', weight: 1.5, dashArray: '6 8', fillOpacity: 0.03 }}
        />
      )}

      {activities.map((activity) => (
        <ActivityMarker
          key={activity.id}
          activity={activity}
          selected={activity.id === selected?.id}
          onSelect={onSelect}
        />
      ))}

      {user && accuracy !== null && accuracy < radius && (
        <Circle
          center={[user.lat, user.lon]}
          radius={accuracy}
          interactive={false}
          pathOptions={{ color: '#2563eb', weight: 0, fillOpacity: 0.12 }}
        />
      )}
      {user && <Marker position={[user.lat, user.lon]} icon={meIcon} interactive={false} zIndexOffset={2000} />}
    </MapContainer>
  )
}
