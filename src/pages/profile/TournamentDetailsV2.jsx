import { faPen, faQrcode } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import GSButton from '../../gs-lib/components/gs-button'
import { avatarFor } from './profileAvatars'
import { statusMeta } from '../../data/mockTournaments'
import { formatNames } from '../../data/profileTournamentStore'
import './TournamentDetailsV2.scss'

// One summary section: a title with an edit pen, then a grey tile with the
// summary. The tile itself is tappable (it opens the full screen).
function SummarySection({ title, onOpen, children }) {
  return (
    <section className="tdv2-section">
      <div className="tdv2-section-header">
        <h3>{title}</h3>
        <GSButton buttonIcon={faPen} type="light-grey icon" isFocusable onClick={() => {}} />
      </div>
      <div className="tdv2-card" role="button" tabIndex={0} onClick={onOpen}>
        <div className="tdv2-card-content">{children}</div>
      </div>
    </section>
  )
}

// Concept 2 of the profile's tournament detail overview (Figma "Tournaments
// (Profile)" → Page): a short summary of each thing the person owns in the
// tournament — team, sponsor, order — each with an arrow to its full screen.
export default function TournamentDetailsV2({ tournament, details, onOpenTeam, onOpenSponsor }) {
  const { team, sponsor, orders } = details
  const order = orders[0]
  const status = statusMeta(tournament.status)

  return (
    <div className="tdv2">
      <div className="tdv2-hero">
        <div className="tdv2-hero-images">
          <div className="tdv2-hero-image">{tournament.image && <img src={tournament.image} alt="" />}</div>
          <div className="tdv2-hero-image" />
        </div>
        <div>
          <div className="tdv2-hero-name">{tournament.name}</div>
          <div className="tdv2-muted">{tournament.organization}</div>
        </div>
        <GSButton type={status.buttonType} title={status.label} isPill hoverType="none" style={{ cursor: 'default' }} />
      </div>

      <SummarySection title="My Team" onOpen={onOpenTeam}>
        <div className="tdv2-avatars">
          {details.players.slice(0, 5).map(player => <img key={player.id} src={avatarFor(player)} alt="" />)}
        </div>
        <div>
          <div className="tdv2-title">{team.name} ({team.adjustment})</div>
          <div className="tdv2-muted">{formatNames(details.players.map(p => p.name))}</div>
        </div>
        <span className="tdv2-code">
          <FontAwesomeIcon icon={faQrcode} />
          {team.code}
        </span>
      </SummarySection>

      <SummarySection title="My Sponsorship" onOpen={onOpenSponsor}>
        <div className="tdv2-sponsor-image" />
        <div>
          <div className="tdv2-title">{sponsor.name}</div>
          <div className="tdv2-muted">Sponsor Website</div>
        </div>
      </SummarySection>

      <SummarySection title="My Order">
        <span className="tdv2-pill">{order.status}</span>
        <div>
          <div className="tdv2-title">{order.amount}</div>
          <div className="tdv2-muted">Package Name, Package Name (x2)</div>
        </div>
        <div className="tdv2-order-meta">
          <div className="tdv2-muted">{order.paymentType}</div>
          <div className="tdv2-muted">{order.dateTime}</div>
          <div className="tdv2-muted">{order.orderType}</div>
        </div>
      </SummarySection>
    </div>
  )
}
