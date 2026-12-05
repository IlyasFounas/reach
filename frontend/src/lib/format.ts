const km = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })
const time = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' })
const dateTime = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.max(10, Math.round(meters / 10) * 10)} m`
  return `${km.format(meters / 1000)} km`
}

/** Today: "14:32"; otherwise "4 déc. 14:32". */
export function formatSync(timestamp: number): string {
  const date = new Date(timestamp)
  const today = date.toDateString() === new Date().toDateString()
  return today ? time.format(date) : dateTime.format(date)
}

const DAYS: Record<string, string> = {
  Mo: 'Lun',
  Tu: 'Mar',
  We: 'Mer',
  Th: 'Jeu',
  Fr: 'Ven',
  Sa: 'Sam',
  Su: 'Dim',
  PH: 'Jours fériés',
}

/** Raw OSM opening_hours -> readable lines (display only, no parsing). */
export function formatOpeningHours(raw: string): string[] {
  return raw
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) =>
      part
        .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b/g, (day) => DAYS[day])
        .replace(/\boff\b/g, 'fermé')
        .replace('24/7', '24 h/24, 7 j/7'),
    )
}
