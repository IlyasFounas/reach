import type { ReactNode } from 'react'
import { categoryInfo, displayName } from '../lib/categories'
import { formatDistance, formatOpeningHours } from '../lib/format'
import type { NearbyActivity } from '../types'
import { BackIcon, ClockIcon, DirectionsIcon, ExternalIcon, HomeIcon, TicketIcon } from './Icons'

interface Props {
  activity: NearbyActivity
  onBack: () => void
}

function Fact({ icon, label, value, wide }: { icon: ReactNode; label: string; value: ReactNode; wide?: boolean }) {
  const unknown = value === null
  return (
    <div className={`fact ${wide ? 'fact--wide' : ''}`}>
      {icon}
      <div>
        <div className="fact__label">{label}</div>
        <div className={`fact__value ${unknown ? 'fact__value--unknown' : ''}`}>{unknown ? 'Non renseigné' : value}</div>
      </div>
    </div>
  )
}

const yesNo = (value: boolean | null, yes: string, no: string) => (value === null ? null : value ? yes : no)

export function ActivityDetail({ activity, onBack }: Props) {
  const info = categoryInfo(activity.category)
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${activity.lat},${activity.lon}&travelmode=walking`
  const hours = activity.opening_hours ? formatOpeningHours(activity.opening_hours) : null

  return (
    <article className="detail">
      <button type="button" className="detail__back" onClick={onBack}>
        <BackIcon /> Liste
      </button>

      <header className="detail__hero">
        <span className={`badge badge--lg g-${info.group}`}>{info.emoji}</span>
        <div>
          <h2 className="detail__name">{displayName(activity)}</h2>
          <p className="detail__meta">
            {info.label} · {formatDistance(activity.distance)}
          </p>
        </div>
      </header>

      <div className="facts">
        <Fact
          wide
          icon={<ClockIcon />}
          label="Horaires"
          value={hours && hours.map((line) => <div key={line}>{line}</div>)}
        />
        <Fact icon={<TicketIcon />} label="Entrée" value={yesNo(activity.fee, 'Payante', 'Gratuite')} />
        <Fact icon={<HomeIcon />} label="Lieu" value={yesNo(activity.indoor, 'Intérieur', 'Extérieur')} />
      </div>

      <div className="actions">
        <a className="btn btn--primary" href={directions} target="_blank" rel="noopener noreferrer">
          <DirectionsIcon /> Itinéraire
        </a>
        <a
          className="btn btn--ghost"
          href={`https://www.openstreetmap.org/${activity.id}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Voir sur OpenStreetMap"
        >
          OSM <ExternalIcon />
        </a>
      </div>
    </article>
  )
}
