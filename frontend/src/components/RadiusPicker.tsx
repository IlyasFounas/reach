import { formatDistance } from '../lib/format'
import { RADII } from '../lib/radius'

interface Props {
  value: number
  onChange: (radius: number) => void
}

export function RadiusPicker({ value, onChange }: Props) {
  return (
    <div className="segmented" role="group" aria-label="Rayon de recherche">
      {RADII.map((radius) => (
        <button key={radius} type="button" aria-pressed={radius === value} onClick={() => onChange(radius)}>
          {formatDistance(radius)}
        </button>
      ))}
    </div>
  )
}
