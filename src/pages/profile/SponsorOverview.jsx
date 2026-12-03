import { faPen, faUpRightFromSquare } from '@fortawesome/free-solid-svg-icons'
import GSButton from '../../gs-lib/components/gs-button'
import './SponsorOverview.scss'

// Sponsor Overview screen (Figma "Tournaments (Profile)" → sponsor page): the
// sponsor hero with its edit pen, then the holes it sponsors, round by
// round. Rendered inside the profile's single tournament side panel.
export default function SponsorOverview({ details, onEditSponsor }) {
  const { sponsor } = details
  const openWebsite = () => window.open(/^https?:/.test(sponsor.website) ? sponsor.website : `https://${sponsor.website}`, '_blank', 'noopener')

  return (
    <div className="spo">
      <div className="spo-hero">
        <div className="spo-hero-top">
          <div className="spo-hero-info">
            <div className="spo-image" />
            <div>
              <div className="spo-name">{sponsor.name}</div>
              <div className="spo-muted">{sponsor.type}</div>
            </div>
          </div>
          <GSButton buttonIcon={faPen} type="light-grey icon" isFocusable onClick={onEditSponsor} />
        </div>
        <div className="spo-website">
          <div>
            <div className="spo-overline">Sponsor Website</div>
            <div className="spo-website-link">{sponsor.website}</div>
          </div>
          <GSButton buttonIcon={faUpRightFromSquare} type="light-grey icon" isFocusable onClick={openWebsite} />
        </div>
        <p className="spo-muted">{sponsor.message}</p>
      </div>

      <section className="spo-section">
        <h3>Sponsored Holes</h3>
        {sponsor.holes.map(round => (
          <div key={round.round} className="spo-tile">
            <div className="spo-tile-info">
              <div className="spo-bold">{round.round}</div>
              <div>
                <div className="spo-muted">{round.dates}</div>
                <div className="spo-muted">{round.course}</div>
              </div>
            </div>
            <div className="spo-holes">
              {round.numbers.map(n => <span key={n} className="spo-hole">{n}</span>)}
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
