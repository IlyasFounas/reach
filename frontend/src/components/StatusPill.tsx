import type { SyncState } from '../hooks/useActivities'
import type { GeoStatus } from '../hooks/useGeolocation'
import { formatSync } from '../lib/format'

interface Props {
  sync: SyncState
  geo: GeoStatus
  lastSync: number | null
}

type Tone = 'ok' | 'warn' | 'busy' | 'muted'

function describe({ sync, geo, lastSync }: Props): [Tone, string] {
  const cached = lastSync ? `cache ${formatSync(lastSync)}` : 'aucun cache'
  switch (sync.kind) {
    case 'loading':
      return ['busy', 'Mise à jour…']
    case 'live':
      return ['ok', `À jour · ${formatSync(lastSync ?? Date.now())}`]
    case 'offline':
      return ['warn', `Hors ligne · ${cached}`]
    default:
      if (geo === 'pending') return ['busy', 'Localisation…']
      if (geo !== 'ok') return ['warn', 'Position indisponible']
      return ['muted', lastSync ? `Cache · ${formatSync(lastSync)}` : 'Prêt']
  }
}

export function StatusPill(props: Props) {
  const [tone, text] = describe(props)
  return (
    <span className={`status status--${tone}`} role="status">
      <span className="status__dot" />
      <span className="status__text">{text}</span>
    </span>
  )
}
