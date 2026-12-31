import { faCircleCheck, faExternalLinkSquareAlt, faFileLines, faPen, faPlus, faCircleUser } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import GSButton from '../../gs-lib/components/gs-button'
import { avatarFor } from './profileAvatars'
import { formatNames } from '../../data/profileTournamentStore'
import TeamCard from './TeamCard'
import GSEmptyList from '../../gs-lib/components/gs-empty-list'
import RoundCard from './RoundCard'
import LiveScoringTile from './LiveScoringTile'
import FormResponsesSummary from './FormResponsesSummary'
import './TournamentTeamOverview.scss'

// Team Overview screen (Figma "Tournaments (Profile)" → team overview): the
// team hero with its edit pen, then a card per player. Rendered inside the
// profile's single tournament side panel, so it has no panel of its own.
export default function TournamentTeamOverview({ details, onEditTeam, onTeamForms, onEditPlayer, onPlayerForms, onAddPlayer, onOpenScorecard, eventSiteUrl, readOnly, formResponses }) {
  const { team, players, rounds, playersPerTeam } = details
  const canAddPlayer = !readOnly && players.length < playersPerTeam

  return (
    <div className="tto">
      <div className="tto-hero">
        <TeamCard
          team={team}
          players={players}
          hideCode
          nameAs="h2"
          actions={
            <>
              <GSButton title="Form Responses" ariaLabel="Form Responses" buttonIcon={faFileLines} type="light-grey" isFocusable onClick={onTeamForms} />
              {!readOnly && <GSButton buttonIcon={faPen} type="light-grey icon" isFocusable onClick={onEditTeam} />}
            </>
          }
        />
        <LiveScoringTile team={team} />
      </div>

      <section className="tto-section">
        <div className="tto-section-header">
          <h3>Players</h3>
          {canAddPlayer && (
            <>
              <span className="tto-add--desktop"><GSButton title="Add Player" buttonIcon={faPlus} type="black" isFocusable onClick={onAddPlayer} /></span>
              <span className="tto-add--mobile"><GSButton buttonIcon={faPlus} type="black icon" isFocusable onClick={onAddPlayer} /></span>
            </>
          )}
        </div>
        {players.length === 0 && (
          <div className="tto-empty">
            <GSEmptyList title="No Players Yet" detail={readOnly ? 'This team had no players.' : 'Add a player to get your team started.'} />
          </div>
        )}
        {players.map(player => (
          <div key={player.id} className="tto-tile tto-player">
            <div className="tto-player-row">
              <img className="tto-player-photo" src={avatarFor(player)} alt="" />
              <div className="tto-player-info">
                <div className="tto-bold">{player.name} ({player.adjustment ?? '+1.3/1 ADJ'})</div>
                <div className="tto-muted">{player.email}</div>
                <div className="tto-player-tags">
                  {player.pro && <span className="tto-pill">Pro</span>}
                  {(player.checkedIn ?? team.checkedIn) && (
                    <span className="tto-pill tto-pill--checked-in">
                      <FontAwesomeIcon icon={faCircleCheck} />
                      <span className="tto-pill-label">Checked In</span>
                    </span>
                  )}
                  {player.mainContact && (
                    <FontAwesomeIcon icon={faCircleUser} title="Team contact" aria-label="Team contact" role="img" />
                  )}
                </div>
              </div>
              <div className="tto-player-actions">
                <GSButton buttonIcon={faFileLines} type="light-grey icon" isFocusable onClick={() => onPlayerForms(player)} />
                {!readOnly && <GSButton buttonIcon={faPen} type="light-grey icon" isFocusable onClick={() => onEditPlayer(player)} />}
              </div>
            </div>
            {player.notes && <div className="tto-notes">{player.notes}</div>}
          </div>
        ))}
      </section>

      <section className="tto-section">
        <div className="tto-section-header">
          <h3>Rounds &amp; Scores</h3>
          {rounds.length > 0 && (
            <GSButton buttonIcon={faExternalLinkSquareAlt} type="light-grey icon" isFocusable onClick={() => window.open(`${eventSiteUrl}/scores`, '_blank', 'noopener')} />
          )}
        </div>
        {rounds.length === 0 ? (
          <div className="tto-empty">
            <GSEmptyList title="No Hole Assignments Yet" detail="Your rounds will show here once you're assigned a hole." />
          </div>
        ) : (
          // Every round is a card with its tee time and a Scorecard button.
          rounds.map(round => (
            <RoundCard
              key={round.id}
              round={round}
              onScorecard={() => onOpenScorecard(round)}
            />
          ))
        )}
      </section>

      <FormResponsesSummary className="tto-section" responses={formResponses} onView={onTeamForms} />
    </div>
  )
}
