import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react'
import { ActivityDetail } from './components/ActivityDetail'
import { ActivityList, ListSkeleton } from './components/ActivityList'
import { CategoryChips } from './components/CategoryChips'
import { LocateIcon, LogoIcon, RefreshIcon } from './components/Icons'
import { MapView } from './components/MapView'
import { RadiusPicker } from './components/RadiusPicker'
import { StatusPill } from './components/StatusPill'
import { TokenGate } from './components/TokenGate'
import { useActivities } from './hooks/useActivities'
import { useGeolocation } from './hooks/useGeolocation'
import { forgetToken, loadToken, saveToken } from './lib/api'
import { categoryInfo, type Group, HIDDEN_BY_DEFAULT } from './lib/categories'
import { formatDistance } from './lib/format'
import { MAX_RADIUS, loadRadius, saveRadius } from './lib/radius'

export default function App() {
  const [token, setToken] = useState(loadToken)
  const [tokenError, setTokenError] = useState<string | null>(null)
  const [radius, setRadius] = useState(loadRadius)
  const [hidden, setHidden] = useState<Set<Group>>(() => new Set(HIDDEN_BY_DEFAULT))
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [recenterKey, setRecenterKey] = useState(0)

  const geo = useGeolocation()
  const onUnauthorized = useCallback(() => {
    forgetToken()
    setToken(null)
    setTokenError('Token refusé par le serveur.')
  }, [])
  const { nearby, sync, center, cacheReady, lastSync, refresh } = useActivities(
    geo.position,
    radius,
    token,
    onUnauthorized,
  )

  useEffect(() => saveRadius(radius), [radius])

  const counts = useMemo(() => {
    const result: Record<Group, number> = { culture: 0, views: 0, attractions: 0, history: 0, memorials: 0, nature: 0 }
    for (const activity of nearby) result[categoryInfo(activity.category).group]++
    return result
  }, [nearby])

  const visible = useMemo(
    () => nearby.filter((activity) => !hidden.has(categoryInfo(activity.category).group)),
    [nearby, hidden],
  )
  const selected = useMemo(() => nearby.find((a) => a.id === selectedId) ?? null, [nearby, selectedId])

  const select = useCallback((id: string) => setSelectedId(id), [])
  const toggleGroup = useCallback(
    (group: Group) =>
      setHidden((prev) => {
        const next = new Set(prev)
        if (next.has(group)) next.delete(group)
        else next.add(group)
        return next
      }),
    [],
  )

  if (!token) {
    return (
      <TokenGate
        error={tokenError}
        onSubmit={(value) => {
          saveToken(value)
          setToken(value)
          setTokenError(null)
        }}
      />
    )
  }

  const logout = () => {
    forgetToken()
    setToken(null)
  }

  return (
    <div className={`app ${expanded ? 'is-expanded' : ''}`}>
      <MapView
        user={geo.position}
        accuracy={geo.accuracy}
        center={center}
        radius={radius}
        activities={visible}
        selected={selected}
        onSelect={select}
        recenterKey={recenterKey}
      />

      <div className="sidebar">
        <header className="topbar">
          <div className="brand">
            <span className="logo">
              <LogoIcon />
            </span>
            <span className="brand__name">Reach</span>
          </div>
          <StatusPill sync={sync} geo={geo.status} lastSync={lastSync} />
        </header>

        <CategoryChips counts={counts} hidden={hidden} onToggle={toggleGroup} />

        <section className="sheet" aria-label="Activités">
          <button
            type="button"
            className="sheet__grabber"
            aria-label={expanded ? 'Réduire la liste' : 'Agrandir la liste'}
            aria-expanded={expanded}
            onClick={() => setExpanded((e) => !e)}
          >
            <span />
          </button>

          {selected ? (
            <div className="sheet__body">
              <ActivityDetail activity={selected} onBack={() => setSelectedId(null)} />
            </div>
          ) : (
            <>
              <div className="sheet__head">
                <div>
                  <h1 className="sheet__title">
                    {visible.length} activité{visible.length > 1 ? 's' : ''}
                  </h1>
                  <p className="sheet__sub">à moins de {formatDistance(radius)}</p>
                </div>
                <RadiusPicker value={radius} onChange={setRadius} />
              </div>

              <div className="sheet__body">
                {sync.kind === 'offline' && (
                  <p className="banner">
                    <span aria-hidden="true">⚠️</span>
                    {sync.message}. Affichage des activités en cache.
                  </p>
                )}
                <SheetContent
                  loading={!cacheReady || (sync.kind === 'loading' && nearby.length === 0) || (geo.status === 'pending' && !center)}
                  geoBlocked={(geo.status === 'denied' || geo.status === 'unavailable') && !center}
                  geoDenied={geo.status === 'denied'}
                  nearbyCount={nearby.length}
                  visibleCount={visible.length}
                  failed={sync.kind === 'offline'}
                  radius={radius}
                  onWiden={() => setRadius(MAX_RADIUS)}
                  onRetry={refresh}
                >
                  <ActivityList items={visible} onSelect={select} />
                </SheetContent>
              </div>
            </>
          )}

          <footer className="sheet__foot">
            <span>
              Données ©{' '}
              <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
                OpenStreetMap
              </a>
            </span>
            <button type="button" className="link" onClick={logout}>
              Changer de token
            </button>
          </footer>
        </section>
      </div>

      <div className="fabs">
        <button
          type="button"
          className="fab"
          onClick={() => setRecenterKey((k) => k + 1)}
          disabled={!geo.position}
          aria-label="Me recentrer"
        >
          <LocateIcon />
        </button>
        <button
          type="button"
          className={`fab ${sync.kind === 'loading' ? 'is-spinning' : ''}`}
          onClick={refresh}
          disabled={!geo.position}
          aria-label="Actualiser"
        >
          <RefreshIcon />
        </button>
      </div>
    </div>
  )
}

interface SheetContentProps {
  loading: boolean
  geoBlocked: boolean
  geoDenied: boolean
  nearbyCount: number
  visibleCount: number
  failed: boolean
  radius: number
  onWiden: () => void
  onRetry: () => void
  children: ReactNode
}

function SheetContent(props: SheetContentProps) {
  const { loading, geoBlocked, geoDenied, nearbyCount, visibleCount, failed, radius, onWiden, onRetry, children } = props

  if (geoBlocked) {
    return (
      <Empty icon="📍" title="Position indisponible">
        {geoDenied
          ? 'Autorise la localisation pour ce site dans les réglages du navigateur (HTTPS obligatoire).'
          : "Ton appareil n'arrive pas à te localiser pour le moment."}
      </Empty>
    )
  }
  if (loading) return <ListSkeleton />
  if (nearbyCount === 0 && failed) {
    return (
      <Empty icon="📡" title="Pas encore de données ici">
        <button type="button" className="btn btn--ghost btn--sm" onClick={onRetry}>
          Réessayer
        </button>
      </Empty>
    )
  }
  if (nearbyCount === 0) {
    return (
      <Empty icon="🧭" title={`Rien à moins de ${formatDistance(radius)}`}>
        {radius < MAX_RADIUS ? (
          <button type="button" className="btn btn--ghost btn--sm" onClick={onWiden}>
            Chercher à {formatDistance(MAX_RADIUS)}
          </button>
        ) : (
          'Aucune activité connue ici, même dans le cache.'
        )}
      </Empty>
    )
  }
  if (visibleCount === 0) {
    return (
      <Empty icon="🙈" title="Toutes les catégories sont masquées">
        Active au moins une catégorie au-dessus.
      </Empty>
    )
  }
  return children
}

function Empty({ icon, title, children }: { icon: string; title: string; children: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty__icon" aria-hidden="true">
        {icon}
      </div>
      <p className="empty__title">{title}</p>
      <div className="empty__text">{children}</div>
    </div>
  )
}
