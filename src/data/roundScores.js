// Hole-by-hole scores for the profile's round scorecards, plus the stats the
// round page shows. Mock scores are generated (deterministic per player and
// round) until real round data exists.
//
// A round either scores the team only (`round.scoring === 'team'`, e.g. a
// scramble — one score per hole for the team) or the players too
// (`'players'`). With player scores the team score is never entered: it's
// always derived from the players' scores (lowest per hole for Best Ball,
// otherwise the sum).

export const COURSE_PARS = [4, 4, 3, 5, 4, 5, 3, 4, 4, 4, 4, 3, 5, 4, 5, 3, 4, 4]
const MOCK_TEES = ['Blue', 'White', 'Gold', 'Red']

export const sum = arr => arr.reduce((a, b) => a + b, 0)

export const formatToPar = n => (n === 0 ? 'E' : n > 0 ? `+${n}` : `−${Math.abs(n)}`)

const hash = str => [...str].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

// Mock 18 hole scores for `key` (a player or team id + round id).
export function mockHoleScores(key) {
  let seed = hash(key)
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 2 ** 32
  }
  return COURSE_PARS.map(par => {
    const r = next()
    return par + (r < 0.12 ? -1 : r < 0.55 ? 0 : r < 0.85 ? 1 : 2)
  })
}

export const playersScored = round => round.scoring === 'players'
const isBestBall = round => /best ball/i.test(round.format ?? '')

// The team's hole scores from its players' (each an array of 18), and the par
// each hole is scored against (a sum multiplies par by the players).
export function deriveTeamScores(playerScores, round) {
  if (isBestBall(round)) return COURSE_PARS.map((_, i) => Math.min(...playerScores.map(s => s[i])))
  return COURSE_PARS.map((_, i) => sum(playerScores.map(s => s[i])))
}
export const teamPars = (round, playerCount) =>
  isBestBall(round) ? COURSE_PARS : COURSE_PARS.map(p => p * Math.max(playerCount, 1))

// Saved / edited scores for a team's round, or the mock ones:
// { team: [18] } (team-only round) or { players: { [playerId]: [18] } }.
export function roundScores(saved, team, players, round) {
  if (playersScored(round)) {
    return { players: Object.fromEntries(players.map(p => [p.id, saved?.players?.[p.id] ?? mockHoleScores(`${p.id}:${round.id}`)])) }
  }
  return { team: saved?.team ?? mockHoleScores(`${team.name}:${round.id}`) }
}

// A player's numbers for the round page tiles.
export function playerRoundStats(player, round, index, holeScores) {
  const strokes = sum(holeScores)
  return {
    handicap: player.adjustment ?? '+1.3/1 ADJ',
    tee: MOCK_TEES[(hash(player.id) + index) % MOCK_TEES.length],
    toPar: strokes - sum(COURSE_PARS),
    strokes,
    out: sum(holeScores.slice(0, 9)),
    in: sum(holeScores.slice(9)),
  }
}
