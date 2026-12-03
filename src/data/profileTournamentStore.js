import { useSyncExternalStore } from 'react'
import { PROFILE_TOURNAMENT_DETAILS } from './mockProfileTournamentDetails'

// The profile's saved tournament details, per tournament id. In memory and
// mirrored to localStorage so edits (Edit Team, ...) survive a refresh.
// Anything a tournament hasn't edited falls back to the mock defaults.
// Screens read it with useTournamentDetails(id) and write with saveDetails.
const STORAGE_KEY = 'gs-profile-tournament-details'

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
  } catch {
    return {}
  }
}

let saved = load()
let snapshots = {}
const listeners = new Set()

const emit = () => {
  snapshots = {}
  listeners.forEach(l => l())
}

export function getDetails(id) {
  if (!snapshots[id]) {
    const merged = { ...PROFILE_TOURNAMENT_DETAILS, ...saved[id] }
    // Players saved before pictures existed pick up their default one by id.
    merged.players = merged.players.map(p => ({
      ...p,
      avatar: p.avatar ?? PROFILE_TOURNAMENT_DETAILS.players.find(d => d.id === p.id)?.avatar,
    }))
    snapshots[id] = merged
  }
  return snapshots[id]
}

// Merge `patch` (any of the top-level detail keys: team, contact, players, ...)
// over what this tournament already has.
export function saveDetails(id, patch) {
  saved = { ...saved, [id]: { ...saved[id], ...patch } }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
  } catch {
    // Storage blocked — the edit still holds for this session.
  }
  emit()
}

const subscribe = listener => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useTournamentDetails = id => useSyncExternalStore(subscribe, () => getDetails(id))

// "First Last", "First Last & First Last", "First Last, First Last & First Last"
// — how a team's players are listed under its name.
export const formatNames = names =>
  names.length <= 1 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`
