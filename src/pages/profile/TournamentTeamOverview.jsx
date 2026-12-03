import { faCircleCheck, faClone, faFileLines, faPen, faPlus, faCircleUser } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import GSButton from '../../gs-lib/components/gs-button'
import { avatarFor } from './profileAvatars'
import { formatNames } from '../../data/profileTournamentStore'
import './TournamentTeamOverview.scss'

// Team Overview screen (Figma "Tournaments (Profile)" → team overview): the
// team hero with its edit pen, then a card per player. Rendered inside the
// profile's single tournament side panel, so it has no panel of its own.
export default function TournamentTeamOverview({ details, onEditTeam, onTeamForms, onEditPlayer, onPlayerForms, onAddPlayer }) {
  const { team, players, rounds, tees, teamHandicaps } = details
  const copyCode = () => navigator.clipboard?.writeText(team.code).catch(() => {})

  return (
    <div className="tto">
      <div className="tto-hero">
        <div className="tto-hero-top">
        <div className="tto-hero-info">
          <div className="tto-avatars">
            {players.slice(0, 5).map(player => <img key={player.id} src={avatarFor(player)} alt="" />)}
          </div>
          <div>
            <div className="tto-team-name">{team.name} ({team.adjustment})</div>
            <div className="tto-muted">{formatNames(players.map(p => p.name))}</div>
          </div>
          <div className="tto-chips">
            {team.checkedIn && (
              <span className="tto-chip tto-chip--checked-in">
                <FontAwesomeIcon icon={faCircleCheck} />
                Checked In
              </span>
            )}
          </div>
        </div>
        <div className="tto-hero-actions">
          <GSButton buttonIcon={faFileLines} type="light-grey icon" isFocusable onClick={onTeamForms} />
          <GSButton buttonIcon={faPen} type="light-grey icon" isFocusable onClick={onEditTeam} />
        </div>
        </div>
        <div className="tto-code">
          <div>
            <div className="tto-overline">Team Code</div>
            <div className="tto-bold">{team.code}</div>
          </div>
          <GSButton buttonIcon={faClone} type="light-grey icon" isFocusable onClick={copyCode} />
        </div>
      </div>

      <section className="tto-section">
        <div className="tto-section-header">
          <h3>Players</h3>
          <GSButton title="Add Player" buttonIcon={faPlus} type="black" isFocusable onClick={onAddPlayer} />
        </div>
        {players.map(player => (
          <div key={player.id} className="tto-tile tto-player">
            <div className="tto-player-row">
              <img className="tto-player-photo" src={avatarFor(player)} alt="" />
              <div className="tto-player-info">
                <div className="tto-bold">{player.name} ({player.adjustment ?? '+1.3/1 ADJ'})</div>
                <div className="tto-muted">{player.email}</div>
                <div className="tto-player-tags">
                  {player.pro && <span className="tto-pill">Pro</span>}
                  <FontAwesomeIcon icon={faCircleUser} />
                </div>
              </div>
              <div className="tto-player-actions">
                <GSButton buttonIcon={faFileLines} type="light-grey icon" isFocusable onClick={() => onPlayerForms(player)} />
                <GSButton buttonIcon={faPen} type="light-grey icon" isFocusable onClick={() => onEditPlayer(player)} />
              </div>
            </div>
            {player.notes && <div className="tto-notes">{player.notes}</div>}
          </div>
        ))}
      </section>

      {rounds.map(round => {
        const teeBlock = tees.find(t => t.round === round.name)
        const handicap = teamHandicaps.find(h => h.round === round.name)
        return (
          <section key={round.id} className="tto-section">
            <h3>{round.name}</h3>
            <div className="tto-tile tto-round">
              <div className="tto-round-info">
                <div className="tto-bold tto-round-name">{round.name}</div>
                <div className="tto-bold tto-muted">{round.status}</div>
                <div className="tto-muted">
                  <div>{round.format}</div>
                  {round.courses.map((course, i) => <div key={i}>{course}</div>)}
                </div>
              </div>
              <div className="tto-round-actions">
                <GSButton title="Scorecard" type="light-grey" isFocusable onClick={() => {}} />
                <GSButton title="Hole Assignments" type="light-grey" isFocusable onClick={() => {}} />
              </div>
            </div>

            <div className="tto-well">
              <div className="tto-overline">Additional Round Details</div>
              {teeBlock && (
                <div className="tto-card">
                  <div className="tto-card-header">
                    <div className="tto-bold">Tees</div>
                    <GSButton buttonIcon={faPen} type="light-grey icon" isFocusable onClick={() => {}} />
                  </div>
                  <div className="tto-card-block tto-card-block--ruled">
                    <div className="tto-overline">{round.name}</div>
                    {teeBlock.groups.map((group, i) => (
                      <div key={i}>
                        <div className="tto-bold">Playing from {group.tee}</div>
                        <div className="tto-muted">{group.players}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {handicap && (
                <div className="tto-card">
                  <div className="tto-card-header">
                    <div className="tto-bold">Team Handicaps</div>
                    <GSButton buttonIcon={faPen} type="light-grey icon" isFocusable onClick={() => {}} />
                  </div>
                  <div className="tto-card-block">
                    <div className="tto-overline">{round.name}</div>
                    <div className="tto-bold">{handicap.value}</div>
                  </div>
                </div>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}
