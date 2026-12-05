export const RADII = [1000, 2000, 5000] as const
export const MAX_RADIUS = RADII[RADII.length - 1]

const KEY = 'reach.radius'

export function loadRadius(): number {
  const saved = Number(localStorage.getItem(KEY))
  return (RADII as readonly number[]).includes(saved) ? saved : 2000
}

export const saveRadius = (radius: number) => localStorage.setItem(KEY, String(radius))
