import GSButton from '../../gs-lib/components/gs-button'
import './RoundCard.scss'

// One of the golfer's rounds (Figma "Tournaments (Profile)" → Vertical List
// Items): the round's name / date / format / courses, then a teal block with
// the hole, tee time, course and who they're paired with, and a Scorecard
// button. Side by side when the card is wide, stacked when narrow. A round is
// only shown once it has a hole. `onOpen` makes the card tappable (opens the
// round's page in the list); `onScorecard` is the button. `titleAs="h2"`
// bumps the round name to an H2 (round page).
export default function RoundCard({ round, onOpen, onScorecard, titleAs: Title = 'h4' }) {
  const stop = e => e.stopPropagation()
  return (
    <div
      className={`round-card${onOpen ? ' round-card--tappable' : ''}`}
      role={onOpen ? 'button' : undefined}
      tabIndex={onOpen ? 0 : undefined}
      onClick={onOpen}
      onKeyDown={onOpen ? e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen()) : undefined}
    >
      <div className="round-card-inner">
      <div className="round-card-details">
        <div>
          <Title className="round-card-title">{round.name}</Title>
          <div className="round-card-muted">{round.date}</div>
        </div>
        <div className="round-card-muted">
          <div>{round.format}</div>
          {round.courses.map((course, i) => <div key={i}>{course}</div>)}
        </div>
      </div>
      <div className="round-card-side">
        <div className="round-card-tile">
          <div className="round-card-tile-top">
            <div className="round-card-hole">{round.hole.replace(/(\d)([A-Za-z])/, "$1 $2")}</div>
            <div className="round-card-tile-divider" />
            <div>
              <div>Tee off at {round.teeOff}</div>
              <div className="round-card-tile-muted">{round.teeCourse}</div>
            </div>
          </div>
          {round.pairedWith && <div className="round-card-tile-muted">Paired with {round.pairedWith}</div>}
        </div>
        <span className="round-card-button" onClick={stop}>
          <GSButton title="Scorecard" type="white" isFocusable onClick={onScorecard} />
        </span>
      </div>
      </div>
    </div>
  )
}
