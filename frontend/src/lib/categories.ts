import type { Activity } from '../types'

export type Group = 'culture' | 'views' | 'attractions' | 'history' | 'memorials' | 'nature'

export interface CategoryInfo {
  label: string
  emoji: string
  group: Group
}

export const GROUPS: { id: Group; label: string; emoji: string }[] = [
  { id: 'culture', label: 'Culture', emoji: '🏛️' },
  { id: 'views', label: 'Points de vue', emoji: '🌄' },
  { id: 'attractions', label: 'Attractions', emoji: '⭐' },
  { id: 'history', label: 'Histoire', emoji: '🏰' },
  { id: 'memorials', label: 'Mémoriaux', emoji: '🕯️' },
  { id: 'nature', label: 'Nature', emoji: '🌳' },
]

const KNOWN: Record<string, CategoryInfo> = {
  museum: { label: 'Musée', emoji: '🏛️', group: 'culture' },
  gallery: { label: 'Galerie', emoji: '🎨', group: 'culture' },
  viewpoint: { label: 'Point de vue', emoji: '🌄', group: 'views' },
  attraction: { label: 'Attraction', emoji: '⭐', group: 'attractions' },
  park: { label: 'Parc', emoji: '🌳', group: 'nature' },
  beach: { label: 'Plage', emoji: '🏖️', group: 'nature' },
}

// Every other category comes from the OSM tag historic=*
const HISTORIC: Record<string, [label: string, emoji: string]> = {
  castle: ['Château', '🏰'],
  fort: ['Fort', '🏯'],
  ruins: ['Ruines', '🧱'],
  monument: ['Monument', '🗽'],
  archaeological_site: ['Site archéologique', '⛏️'],
  church: ['Église historique', '⛪'],
  monastery: ['Monastère', '⛪'],
  building: ['Bâtiment historique', '🏛️'],
  manor: ['Manoir', '🏡'],
  city_gate: ['Porte de ville', '🚪'],
  statue: ['Statue', '🗿'],
}

// Very numerous in cities (591 memorials out of 868 places in central Prague): own group, hidden by default
const MEMORIALS: Record<string, [label: string, emoji: string]> = {
  memorial: ['Mémorial', '🕯️'],
  tomb: ['Tombe', '🪦'],
  wayside_cross: ['Calvaire', '✝️'],
  wayside_shrine: ['Oratoire', '🛕'],
  boundary_stone: ['Borne', '🪨'],
}

export const HIDDEN_BY_DEFAULT: Group[] = ['memorials']

export function categoryInfo(category: string): CategoryInfo {
  const known = KNOWN[category]
  if (known) return known
  const memorial = MEMORIALS[category]
  if (memorial) return { label: memorial[0], emoji: memorial[1], group: 'memorials' }
  const [label, emoji] = HISTORIC[category] ?? ['Site historique', '📜']
  return { label, emoji, group: 'history' }
}

export const displayName = (activity: Activity) =>
  activity.name ?? categoryInfo(activity.category).label
