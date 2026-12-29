import { useEffect, useState } from 'react'
import { defaultTypography } from '../../gs-lib/helpers/Theme'
import GSFormSection from '../../gs-lib/components/gs-form-section'
import GSScorecard from '../../gs-lib/components/scorecard/gs-scorecard'
import { COURSE_PARS, deriveTeamScores, formatToPar, playersScored, sum, teamPars } from '../../data/roundScores'
import './RoundScorecard.scss'

// Tablet and below (same cutoff as the tablet() media-query mixin).
const TABLET_QUERY = '(max-width: 1100px)'
function useIsTablet() {
  const [match, setMatch] = useState(() => window.matchMedia(TABLET_QUERY).matches)
  useEffect(() => {
    const mql = window.matchMedia(TABLET_QUERY)
    const update = () => setMatch(mql.matches)
    mql.addEventListener('change', update)
    return () => mql.removeEventListener('change', update)
  }, [])
  return match
}

const toHoles = (scores, pars) => pars.map((par, i) => ({ position: i + 1, number: i + 1, par, score: scores[i] }))

// One scorecard: the name, the round and its total / to par, then the holes.
// The nines sit on one row on desktop and wrap onto two rows at tablet size
// and below (Figma "Scorecard Details" Large / Small).
function ScorecardSection({ title, note, scores, pars }) {
  const wrapNines = useIsTablet()
  const total = sum(scores)
  // A form section per scorecard: its action bar (the name as an H3, the
  // total and to par on the right) and the scorecard itself.
  return (
    <GSFormSection
      title={title}
      titleType="H3"
      sectionActions={[
        {
          customView: (
            <div className="rs-total" style={{ ...defaultTypography.headline3 }}>
              <span className="rs-bold">{total}</span> <span className="rs-muted">{formatToPar(total - sum(pars))}</span>
            </div>
          ),
        },
      ]}
      extras={
        <>
          {note && <div className="rs-muted">{note}</div>}
          <div className="rs-grid">
            <GSScorecard
              holes={toHoles(scores, pars)}
              showTotalColumn
              splitNines={wrapNines}
              startingHole={1}
            />
          </div>
        </>
      }
    />
  )
}

// A team's scorecard for a round (Figma "Tournaments (Profile)" → Scorecard
// Details), view only. Team-only rounds: one team scorecard. Rounds that
// score the players: a scorecard per player, and the team's above them —
// always derived from the players' scores. `draft` holds the scores
// ({ team } or { players }).
export default function RoundScorecard({ round, team, players, draft }) {
  const withPlayers = playersScored(round)
  return (
    <div className="rs">
      <div className="rs-header">
        <h2 className="rs-title">{round.name} Scorecard</h2>
      </div>
      {withPlayers ? (
        <>
          <ScorecardSection
            title={team.name}
            note="Team score comes from the players' scores below."
            scores={deriveTeamScores(players.map(p => draft.players[p.id]), round)}
            pars={teamPars(round, players.length)}
          />
          {players.map(player => (
            <ScorecardSection
              key={player.id}
              title={player.name}
              scores={draft.players[player.id]}
              pars={COURSE_PARS}
            />
          ))}
        </>
      ) : (
        <ScorecardSection
          title={team.name}
          scores={draft.team}
          pars={COURSE_PARS}
        />
      )}
    </div>
  )
}
