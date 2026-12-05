import { categoryInfo, displayName } from '../lib/categories'
import { formatDistance } from '../lib/format'
import type { NearbyActivity } from '../types'

interface Props {
  items: NearbyActivity[]
  onSelect: (id: string) => void
}

export function ActivityList({ items, onSelect }: Props) {
  return (
    <ul className="list">
      {items.map((activity) => {
        const info = categoryInfo(activity.category)
        const extras = [
          info.label,
          activity.fee === false && 'Gratuit',
          activity.indoor === true && 'Intérieur',
          activity.opening_hours && 'Horaires',
        ].filter(Boolean)
        return (
          <li key={activity.id}>
            <button type="button" className="row" onClick={() => onSelect(activity.id)}>
              <span className={`badge g-${info.group}`}>{info.emoji}</span>
              <span className="row__main">
                <span className="row__name">{displayName(activity)}</span>
                <span className="row__meta">{extras.join(' · ')}</span>
              </span>
              <span className="row__dist">{formatDistance(activity.distance)}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export function ListSkeleton() {
  return (
    <ul className="list" aria-busy="true" aria-label="Chargement">
      {Array.from({ length: 5 }, (_, i) => (
        <li key={i} className="row row--skeleton">
          <span className="badge skeleton" />
          <span className="row__main">
            <span className="skeleton skeleton--line" />
            <span className="skeleton skeleton--line skeleton--short" />
          </span>
        </li>
      ))}
    </ul>
  )
}
