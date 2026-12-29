import { faArrowRight, faExternalLinkSquare } from '@fortawesome/free-solid-svg-icons'
import GSButton from '../../gs-lib/components/gs-button'
import { formatMoney, STATUS_META, STATUS_TYPE } from '../../components/orders/orderUtils'
import TeamCard from './TeamCard'
import { sponsorLogoFor } from '../../data/sponsorImages'
import './TournamentDetailsV2.scss'

// One summary section: a title, then a grey tile per item (a tournament can
// have several teams, sponsors or orders). Each tile is tappable and opens
// that item's full screen.
function SummarySection({ title, children }) {
  return (
    <section className="tdv2-section">
      <div className="tdv2-section-header">
        <h3>{title}</h3>
      </div>
      {children}
    </section>
  )
}

// A grey tile: the tile or its arrow button opens the item's details page.
function SummaryTile({ onOpen, children }) {
  return (
    <div className="tdv2-card" role="button" tabIndex={0} onClick={onOpen}>
      <div className="tdv2-card-content">{children}</div>
      <GSButton
        buttonIcon={faArrowRight}
        type="light-grey icon"
        isFocusable
        onClick={e => {
          e?.stopPropagation?.()
          onOpen()
        }}
      />
    </div>
  )
}

// Concept 2 of the profile's tournament detail overview (Figma "Tournaments
// (Profile)" → Page): a short summary of each thing the person owns in the
// tournament — team, sponsor, order — each with an arrow to its full screen.
export default function TournamentDetailsV2({ tournament, details, onOpenTeam, onOpenSponsor, onOpenOrder, onManage }) {
  const { orders } = details
  const eventSiteUrl = `https://events.golfstatus.dev/${tournament.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
    const { teams, sponsors } = details
  // A section the person has nothing in is left out, unless the tournament
  // asks to show its empty states.
  const show = list => list.length > 0

  return (
    <div className="tdv2">
      <div className="tdv2-hero-wrap">
        {tournament.banner && (
          <div className="tdv2-banner">
            <img src={tournament.banner} alt="" />
          </div>
        )}
        <div className="tdv2-hero">
          <div className="tdv2-hero-info">
            <div>
              <h2 className="tdv2-hero-name">{tournament.name}</h2>
              <div className="tdv2-muted">{tournament.dates}</div>
            </div>
            <div>
              <div className="tdv2-muted">{tournament.course}</div>
              <div className="tdv2-muted">{tournament.location}</div>
            </div>
            <div className="tdv2-hero-buttons">
              {/* Playing + managing: Manage Tournament replaces the Event Site button. */}
              {!tournament.roles?.includes('managing') && (
                <div className="tdv2-site-button">
                  <GSButton
                    title="Event Site"
                    type="light-grey"
                    rightIcon={faExternalLinkSquare}
                    isFocusable
                    onClick={() => window.open(eventSiteUrl, '_blank', 'noopener')}
                  />
                </div>
              )}
              {tournament.roles?.includes('managing') && (
                <div className="tdv2-site-button">
                  <GSButton title="Manage Tournament" type="black" rightIcon={faExternalLinkSquare} isFocusable onClick={onManage} />
                </div>
              )}
            </div>
          </div>
          <div className="tdv2-hero-images">
            <div className="tdv2-hero-image">{tournament.image && <img src={tournament.image} alt="" />}</div>
            <div className="tdv2-hero-image">
              {sponsorLogoFor(tournament.id ?? tournament.name) && <img src={sponsorLogoFor(tournament.id ?? tournament.name)} alt="" />}
            </div>
          </div>
        </div>
      </div>

      {show(teams) && <SummarySection title={teams.length > 1 ? 'My Teams' : 'My Team'}>
        {teams.map(({ id, team, players }) => (
          <TeamCard
            key={id}
            team={team}
            players={players}
            hideCode
            codePill
            nameAs="h4"
            onOpen={() => onOpenTeam({ id })}
            actions={<GSButton buttonIcon={faArrowRight} type="light-grey icon" isFocusable onClick={() => onOpenTeam({ id })} />}
          />
        ))}
      </SummarySection>}

      {show(sponsors) && <SummarySection title={sponsors.length > 1 ? 'My Sponsorships' : 'My Sponsorship'}>
        {sponsors.map(sponsor => (
          <SummaryTile key={sponsor.id ?? sponsor.name} onOpen={() => onOpenSponsor(sponsor)}>
            <div className="tdv2-sponsor-image">{sponsor.image && <img src={sponsor.image} alt="" />}</div>
            <div>
              <h4 className="tdv2-title">{sponsor.name}</h4>
              <div className="tdv2-muted">Sponsor Website</div>
            </div>
          </SummaryTile>
        ))}
      </SummarySection>}

      {show(orders) && <SummarySection title={orders.length > 1 ? 'My Orders' : 'My Order'}>
        {orders.map(order => {
          // Same as the order page: an invoice or pay-at-course order that
          // hasn't been paid reads "Unpaid", not "Pending".
          const awaitingPayment = order.status === 'pending' && ['Invoice', 'Pay at Course'].includes(order.paymentType)
          const orderStatus = awaitingPayment ? { label: 'Unpaid', className: 'warning' } : STATUS_META[order.status]
          return (
            <SummaryTile key={order.id} onOpen={() => onOpenOrder(order)}>
              <div>
                <h4 className="tdv2-title">${formatMoney(order.amount)}</h4>
                <div className="tdv2-muted">{order.dateTime}</div>
              </div>
              <div className="tdv2-muted">{order.packages.join(', ')}</div>
              <GSButton type={`status ${STATUS_TYPE[orderStatus.className]}`} title={orderStatus.label} isPill hoverType="none" style={{ cursor: 'default' }} />
            </SummaryTile>
          )
        })}
      </SummarySection>}
    </div>
  )
}
