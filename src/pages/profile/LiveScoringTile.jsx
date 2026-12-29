import { faArrowUpFromBracket, faClone } from '@fortawesome/free-solid-svg-icons'
import GSButton from '../../gs-lib/components/gs-button'
import './LiveScoringTile.scss'

// Cyan tile with the team's live-scoring code and copy / share actions
// (Team Overview, below the team details).
export default function LiveScoringTile({ team }) {
  const copyCode = () => navigator.clipboard?.writeText(team.code).catch(() => {})
  // Opens the native share sheet with the team code; falls back to copying
  // where the Web Share API isn't available (e.g. desktop browsers).
  const shareCode = () => {
    if (navigator.share) {
      navigator.share({ title: `${team.name} Team Code`, text: team.code }).catch(() => {})
    } else {
      copyCode()
    }
  }

  return (
    <div className="live-scoring-tile">
      <div className="live-scoring-text">
        <div className="live-scoring-label">Live-scoring Code</div>
        <div className="live-scoring-value">{team.code}</div>
      </div>
      <div className="live-scoring-actions">
        <GSButton buttonIcon={faClone} type="transparent white icon" isFocusable onClick={copyCode} />
        <span className="live-scoring-share live-scoring-share--desktop">
          <GSButton title="Share Code" buttonIcon={faArrowUpFromBracket} type="white" isFocusable onClick={shareCode} />
        </span>
        <span className="live-scoring-share live-scoring-share--mobile">
          <GSButton buttonIcon={faArrowUpFromBracket} type="white icon" isFocusable onClick={shareCode} />
        </span>
      </div>
    </div>
  )
}
