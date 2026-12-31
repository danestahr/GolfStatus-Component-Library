import { faArrowUpFromBracket, faCircleCheck, faClone, faQrcode, faUserCheck } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import GSButton from '../../gs-lib/components/gs-button'
import { avatarFor } from './profileAvatars'
import { formatNames } from '../../data/profileTournamentStore'
import './TeamCard.scss'

// The team card (Figma "Tournaments (Profile)" → My Team): avatars, team name,
// teammates, check-in status and the live-scoring code with copy / share.
// Used by the tournament overview tile (`onOpen` + an arrow in `actions`) and
// the Team Overview header (edit / forms buttons in `actions`).
export default function TeamCard({ team, players, actions, onOpen, hideCode, codePill, nameAs: NameTag = 'div' }) {
  const copyCode = () => navigator.clipboard?.writeText(team.code).catch(() => {})
  // Opens the native iOS/Android share sheet with the team code; falls back to
  // copying where the Web Share API isn't available (e.g. desktop browsers).
  const shareCode = () => {
    if (navigator.share) {
      navigator.share({ title: `${team.name} Team Code`, text: team.code }).catch(() => {})
    } else {
      copyCode()
    }
  }
  const stop = e => e.stopPropagation()
  const checkedInCount = players.filter(p => p.checkedIn ?? team.checkedIn).length
  const allCheckedIn = players.length > 0 && checkedInCount === players.length

  // Sits before the code pill, or after it on the summary tile.
  const progress = players.length > 0 && (
    <span className="team-card-count">{checkedInCount} of {players.length} checked in</span>
  )

  return (
    <div
      className={`team-card${onOpen ? ' is-clickable' : ''}${codePill ? ' is-compact' : ''}`}
      role={onOpen ? 'button' : undefined}
      tabIndex={onOpen ? 0 : undefined}
      onClick={onOpen}
    >
      <div className="team-card-top">
        <div className="team-card-info">
          <div className="team-card-avatars">
            {players.map(player => (
              <img
                key={player.id}
                className={(player.checkedIn ?? team.checkedIn) ? 'is-checked-in' : undefined}
                src={avatarFor(player)}
                alt=""
              />
            ))}
          </div>
          <div className="team-card-text">
            <NameTag className="team-card-name">{team.name} ({team.adjustment})</NameTag>
            <div className="team-card-players">{formatNames(players.map(p => p.name))}</div>
          </div>
          <div className="team-card-pills">
            {allCheckedIn ? (
              <span className="team-card-status">
                <FontAwesomeIcon icon={codePill ? faUserCheck : faCircleCheck} />
                <span className="team-card-status-label">Checked In</span>
              </span>
            ) : (
              !codePill && progress
            )}
            {codePill && (
              <button type="button" className="team-card-code-pill" onClick={e => { stop(e); copyCode() }} aria-label={`Copy team code ${team.code}`}>
                <FontAwesomeIcon icon={faQrcode} />
                {team.code}
              </button>
            )}
            {codePill && !allCheckedIn && progress}
          </div>
        </div>
        {actions && <div className="team-card-actions" onClick={stop}>{actions}</div>}
      </div>

      {!hideCode && <div className="team-card-code" onClick={stop}>
        <div className="team-card-code-text">
          <div className="team-card-code-label">Live-scoring Code</div>
          <div className="team-card-code-value">{team.code}</div>
        </div>
        <div className="team-card-code-actions">
          <GSButton buttonIcon={faClone} type="transparent white icon" isFocusable onClick={copyCode} />
          <span className="team-card-share team-card-share--desktop">
            <GSButton title="Share Code" buttonIcon={faArrowUpFromBracket} type="white" isFocusable onClick={shareCode} />
          </span>
          <span className="team-card-share team-card-share--mobile">
            <GSButton buttonIcon={faArrowUpFromBracket} type="white icon" isFocusable onClick={shareCode} />
          </span>
        </div>
      </div>}
    </div>
  )
}
