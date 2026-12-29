import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import { avatarFor } from './profileAvatars'
import { formatToPar, playerRoundStats, playersScored } from '../../data/roundScores'
import RoundCard from './RoundCard'
import './RoundOverview.scss'

function ScoreGroup({ label, value }) {
  return (
    <div className="ro-group">
      <div className="ro-group-label">{label}</div>
      <div className="ro-group-value">{value}</div>
    </div>
  )
}

// A round's page (multi-round events): the header with the round card, then
// the team's players with what they're playing this round — handicap, tees,
// score to par and total strokes. Same tile framework as the Team Overview,
// with the score box styled after the scorecard list items (/scorecards).
export default function RoundOverview({ round, team, players, scoresFor, onScorecard }) {
  return (
    <div className="ro">
      <div className="ro-header">
        <RoundCard round={round} titleAs="h2" onScorecard={onScorecard} />
      </div>
      <section className="ro-section">
        <h3>Players</h3>
        {players.map((player, i) => {
          const stats = playerRoundStats(player, round, i, scoresFor(player))
          return (
            <div key={player.id} className="ro-player">
              <div className="ro-player-row">
                <img className="ro-player-photo" src={avatarFor(player)} alt="" />
                <div className="ro-player-info">
                  <div className="ro-bold">{player.name} ({stats.handicap})</div>
                  <div className="ro-player-tags">
                    {player.pro && <span className="ro-pill">Pro</span>}
                    {(player.checkedIn ?? team.checkedIn) && (
                      <span className="ro-pill ro-pill--checked-in">
                        <FontAwesomeIcon icon={faCircleCheck} />
                        Checked In
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="ro-score-box">
                {playersScored(round) && (
                  <>
                    <div className="ro-total">
                      <span className="ro-total-strokes">{stats.strokes}</span>
                      <span className="ro-par">{formatToPar(stats.toPar)}</span>
                    </div>
                    <div className="ro-divider" />
                  </>
                )}
                <ScoreGroup label="Tees" value={stats.tee} />
                {playersScored(round) && (
                  <>
                    <ScoreGroup label="Out" value={stats.out} />
                    <ScoreGroup label="In" value={stats.in} />
                  </>
                )}
              </div>
            </div>
          )
        })}
      </section>
    </div>
  )
}
