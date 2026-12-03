import { faCircleCheck, faPen, faPlus, faQrcode } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import GSButton from '../../gs-lib/components/gs-button'
import { avatarFor } from './profileAvatars'
import { formatNames } from '../../data/profileTournamentStore'
import './TournamentDetailsV1.scss'

const EditButton = () => <GSButton buttonIcon={faPen} type="light-grey icon" isFocusable onClick={() => {}} />

// A titled block of the details scroll, separated from the one above by a rule.
function Section({ title, action, children }) {
  return (
    <section className="tdv1-section">
      <div className="tdv1-section-header">
        <h3>{title}</h3>
        {action}
      </div>
      {children}
    </section>
  )
}

// Grey well that holds white detail cards under an overline label.
function DetailWell({ label, children }) {
  return (
    <div className="tdv1-well">
      <div className="tdv1-overline">{label}</div>
      {children}
    </div>
  )
}

// Concept 1 of the profile's tournament detail overview (Figma "Tournaments
// (Profile)" → Create): everything about the signed-in person's entry in one
// scroll — team, sponsor, players, rounds, then each order. The next concept
// ships as TournamentDetailsV2 at .../details-v2.
export default function TournamentDetailsV1({ details }) {
  const { team, sponsor, players, rounds, tees, teamHandicaps, orders } = details

  return (
    <div className="tdv1">
      <div className="tdv1-hero">
        <div className="tdv1-hero-info">
          <div className="tdv1-avatars">
            {players.slice(0, 5).map(player => <img key={player.id} src={avatarFor(player)} alt="" />)}
          </div>
          <div className="tdv1-team-name">{team.name} ({team.adjustment})</div>
          <div className="tdv1-muted">{formatNames(players.map(p => p.name))}</div>
          <span className="tdv1-code">
            <FontAwesomeIcon icon={faQrcode} />
            {team.code}
          </span>
        </div>
        <div className="tdv1-hero-actions">
          <button type="button" className="tdv1-checkin">
            <FontAwesomeIcon icon={faCircleCheck} />
            Check In
          </button>
          <EditButton />
        </div>
      </div>

      <Section title="Sponsors">
        <div className="tdv1-tile tdv1-sponsor">
          <div className="tdv1-sponsor-image" />
          <div className="tdv1-sponsor-info">
            <div className="tdv1-bold">{sponsor.name}</div>
            <div className="tdv1-muted">{sponsor.type}</div>
            <div className="tdv1-muted tdv1-sponsor-tier">{sponsor.tier}</div>
          </div>
          <EditButton />
        </div>
      </Section>

      <Section title="Players">
        {players.map(player => (
          <div key={player.id} className="tdv1-tile tdv1-player">
            <div className="tdv1-player-row">
              <div className="tdv1-player-main">
                <img className="tdv1-player-avatar" src={avatarFor(player)} alt="" />
                <div>
                  <div className="tdv1-bold">{player.name}</div>
                  <div className="tdv1-bold">({player.handicap})</div>
                  <div className="tdv1-muted">{player.email}</div>
                  <div className="tdv1-muted">{player.phone}</div>
                </div>
              </div>
              <div className="tdv1-player-actions">
                {player.pro && <span className="tdv1-pill">Pro</span>}
                <EditButton />
              </div>
            </div>
            {player.note && <div className="tdv1-note">{player.note}</div>}
          </div>
        ))}
        <button type="button" className="tdv1-tile tdv1-add">
          <FontAwesomeIcon icon={faPlus} />
          Add Player
        </button>
      </Section>

      <Section title="Rounds & Scorecards">
        {rounds.map(round => (
          <div key={round.id} className="tdv1-tile tdv1-round">
            <div>
              <div className="tdv1-bold">{round.name}</div>
              <div className="tdv1-round-status">{round.status}</div>
              <div className="tdv1-muted">{round.format}</div>
              {round.courses.map((course, i) => <div key={i} className="tdv1-muted">{course}</div>)}
            </div>
            <div className="tdv1-round-actions">
              <GSButton title="Scorecard" type="light-grey" isFocusable onClick={() => {}} />
              <GSButton title="Hole Assignments" type="light-grey" isFocusable onClick={() => {}} />
            </div>
          </div>
        ))}

        <DetailWell label="Additional Round Details">
          <div className="tdv1-card">
            <div className="tdv1-card-header">
              <h4>Tees</h4>
              <EditButton />
            </div>
            {tees.map(block => (
              <div key={block.round} className="tdv1-card-block">
                <div className="tdv1-overline">{block.round}</div>
                {block.groups.map((group, i) => (
                  <div key={i}>
                    <div className="tdv1-bold">Playing from {group.tee}</div>
                    <div className="tdv1-muted">{group.players}</div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="tdv1-card">
            <div className="tdv1-card-header">
              <h4>Team Handicaps</h4>
              <EditButton />
            </div>
            {teamHandicaps.map(item => (
              <div key={item.round} className="tdv1-card-block">
                <div className="tdv1-overline">{item.round}</div>
                <div className="tdv1-bold">{item.value}</div>
              </div>
            ))}
          </div>
        </DetailWell>
      </Section>

      {orders.map(order => (
        <Section
          key={order.id}
          title={`Order ${order.number}`}
          action={<GSButton title="View Order" type="light-grey" isFocusable onClick={() => {}} />}
        >
          <div className="tdv1-tile tdv1-order">
            <div>
              <div className="tdv1-bold">{order.buyer}</div>
              <div className="tdv1-muted">{order.email}</div>
              <div className="tdv1-muted">{order.phone}</div>
              <div className="tdv1-order-gap tdv1-muted">{order.paymentType}</div>
              <div className="tdv1-muted">{order.dateTime}</div>
              <div className="tdv1-muted">{order.orderType}</div>
            </div>
            <div className="tdv1-order-side">
              <div className="tdv1-bold">{order.amount}</div>
              <span className="tdv1-pill">{order.status}</span>
            </div>
          </div>

          <DetailWell label="Additional Order Details">
            <div className="tdv1-card">
              <h4 className="tdv1-card-title">Order Details</h4>
              {order.lineItems.map((item, i) => (
                <div key={i} className="tdv1-line">
                  <span className="tdv1-muted">{item.name}</span>
                  <div className="tdv1-line-value">
                    <span className="tdv1-bold">{item.amount}</span>
                    {item.note && <span className="tdv1-muted">{item.note}</span>}
                  </div>
                </div>
              ))}
              <div className="tdv1-line">
                <div>
                  <div className="tdv1-bold">Total Paid</div>
                  <div className="tdv1-muted">{order.total.method}</div>
                  <div className="tdv1-muted">{order.total.dateTime}</div>
                </div>
                <span className="tdv1-bold">{order.total.amount}</span>
              </div>
            </div>

            {order.formResponses && (
              <div className="tdv1-card">
                <h4 className="tdv1-card-title">Form Responses</h4>
                {order.formResponses.map((response, i) => (
                  <div key={i} className="tdv1-response">
                    <div>
                      <div className="tdv1-overline">{response.packageName}</div>
                      <div className="tdv1-bold">{response.question}</div>
                      {response.answers.map((answer, j) => (
                        <div key={j} className="tdv1-answer">
                          <div className="tdv1-answer-label">{answer.label}</div>
                          <div className="tdv1-muted">{answer.value}</div>
                        </div>
                      ))}
                    </div>
                    <EditButton />
                  </div>
                ))}
              </div>
            )}
          </DetailWell>
        </Section>
      ))}
    </div>
  )
}
