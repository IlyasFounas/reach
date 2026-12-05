import type { Activity, ActivityList, LatLon } from '../types'
import { roundCoord } from './geo'

const TOKEN_KEY = 'reach.token'
const TIMEOUT_MS = 90_000 // Overpass can take ~30 s for a dense city

// The token is typed once on the device and never baked into the JS bundle.
export const loadToken = () => localStorage.getItem(TOKEN_KEY)
export const saveToken = (token: string) => localStorage.setItem(TOKEN_KEY, token)
export const forgetToken = () => localStorage.removeItem(TOKEN_KEY)

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const MESSAGES: Record<number, string> = {
  401: 'Token refusé',
  502: 'Serveur indisponible',
  504: 'OpenStreetMap ne répond pas',
}

export async function fetchActivities(
  position: LatLon,
  radius: number,
  token: string,
  signal: AbortSignal,
): Promise<Activity[]> {
  const params = new URLSearchParams({
    lat: String(roundCoord(position.lat)),
    lon: String(roundCoord(position.lon)),
    radius: String(radius),
  })

  let response: Response
  try {
    response = await fetch(`/api/activities?${params}`, {
      headers: { 'X-Api-Token': token },
      cache: 'no-store',
      signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
    })
  } catch (error) {
    if (signal.aborted) throw error
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new ApiError(0, 'Le serveur met trop de temps à répondre')
    }
    throw new ApiError(0, 'Pas de connexion')
  }

  if (!response.ok) {
    throw new ApiError(response.status, MESSAGES[response.status] ?? `Erreur serveur (${response.status})`)
  }
  const data = (await response.json()) as ActivityList
  return data.activities
}
