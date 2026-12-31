import { faCircleArrowDown, faExternalLinkSquareAlt, faFileInvoice, faFileLines, faPaperPlane, faPen, faReceipt } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import GSButton from '../../gs-lib/components/gs-button'
import { formatMoney, STATUS_META, STATUS_TYPE } from '../../components/orders/orderUtils.js'
import FormResponsesSummary from './FormResponsesSummary'
import './TournamentOrderDetails.scss'

// Order Details screen (Figma "Tournaments (Profile)" → order details): the
// order summary with its invoice actions and contact, a Form Responses
// summary, and the line items. Rendered inside the profile's single
// tournament side panel, so the panel supplies the title. The pen opens Edit
// Order and "View Responses" opens the order's Edit Form Responses screen.
export default function TournamentOrderDetails({ order, onEdit, onEditResponses, readOnly }) {
  if (!order) return <div className="tod"><section className="tod-section">Order not found.</section></div>
  // Payment variations: Credit Card / Bank Account (paid), Invoice (paid or
  // unpaid, unpaid links to the invoice payment page) and Pay at Course
  // (unpaid until it's collected at the course, then paid).
  const isInvoice = order.paymentType === 'Invoice'
  const isPaid = order.status === 'paid'
  const isUnpaid = !isPaid && order.status !== 'refunded' && order.status !== 'void'
  const status = isUnpaid ? { label: 'Unpaid', className: 'warning' } : STATUS_META[order.status]
  const totalPaid = isPaid ? order.amount : Math.min(order.amountPaid ?? 0, order.amount)
  const totalDue = isUnpaid ? order.amount - totalPaid : 0

  return (
    <div className="tod">
      <section className="tod-section tod-summary">
        <div className="tod-row">
          <div className="tod-info">
            <div>
              <h2 className="tod-amount">${formatMoney(order.amount)}</h2>
              <div className="tod-muted">{order.dateTime}</div>
            </div>
            <div className="tod-muted">{order.packages.join(', ')}</div>
            <GSButton type={`status ${STATUS_TYPE[status.className]}`} title={status.label} isPill hoverType="none" style={{ cursor: 'default' }} />
          </div>
          <div className="tod-actions">
            {isInvoice ? (
              <>
                {isUnpaid && (
                  <GSButton
                    title="Pay Invoice"
                    rightIcon={faExternalLinkSquareAlt}
                    type="light-grey"
                    isFocusable
                    onClick={() => window.open(order.invoiceUrl ?? `https://events.golfstatus.dev/pay/invoice/${order.id}`, '_blank', 'noopener')}
                  />
                )}
                <GSButton title="View Invoice" buttonIcon={faFileInvoice} type="light-grey" isFocusable onClick={() => {}} />
                <GSButton title="Resend Invoice" buttonIcon={faPaperPlane} type="light-grey" isFocusable onClick={() => {}} />
              </>
            ) : (
              <GSButton title="Resend Receipt" buttonIcon={faReceipt} type="light-grey" isFocusable onClick={() => {}} />
            )}
            <GSButton buttonIcon={faCircleArrowDown} type="light-grey icon" isFocusable onClick={() => {}} />
          </div>
        </div>

        <hr className="tod-divider" />

        <div className="tod-row">
          <div className="tod-info">
            <div>
              {order.companyName && <div className="tod-muted">{order.companyName}</div>}
              <div className="tod-bold">{order.buyerName}</div>
              <div className="tod-muted">{order.email}</div>
              <div className="tod-muted">{order.phone}</div>
            </div>
            <div>
              <div className="tod-muted">{order.paymentType}</div>
              <div className="tod-muted">{order.orderType}</div>
            </div>
          </div>
          <div className="tod-contact-actions">
            {order.formResponses?.length > 0 && (
              <GSButton title="Form Responses" ariaLabel="Form Responses" buttonIcon={faFileLines} type="light-grey" isFocusable onClick={onEditResponses} />
            )}
            {!readOnly && <GSButton buttonIcon={faPen} type="light-grey icon" isFocusable onClick={onEdit} />}
          </div>
        </div>
      </section>

      <section className="tod-section">
        <h3>Order Details</h3>
        <div className="tod-tiles">
          {/* Packages */}
          <div className="tod-tile">
            {order.lineItems.map((item, i) => (
              <div key={i} className="tod-line">
                <div>{item.name}</div>
                <div className="tod-line-value">
                  <div>${formatMoney(item.unitPrice * item.quantity)}</div>
                  {item.quantity > 1 && <div className="tod-muted">({item.quantity} x ${formatMoney(item.unitPrice)})</div>}
                </div>
              </div>
            ))}
          </div>

          {order.donation > 0 && (
            <div className="tod-tile">
              <div className="tod-line">
                <div>Donation</div>
                <div>${formatMoney(order.donation)}</div>
              </div>
            </div>
          )}

          {order.fee > 0 && (
            <div className="tod-tile">
              <div className="tod-line">
                <div>Fee</div>
                <div>${formatMoney(order.fee)}</div>
              </div>
            </div>
          )}

          <div className="tod-tile">
            {/* One total: Total Paid, which becomes Total Due while unpaid. */}
            <div className="tod-line tod-total">
              <div>
                <div className="tod-total-label">{isUnpaid ? 'Total Due' : 'Total Paid'}</div>
                <div className="tod-muted">{order.lineItems.length} {order.lineItems.length === 1 ? 'Package' : 'Packages'}{order.donation > 0 ? ' + Donation' : ''}{order.fee > 0 ? ' + Fee' : ''}</div>
              </div>
              <div className="tod-total-label">${formatMoney(isUnpaid ? totalDue : totalPaid)}</div>
            </div>
          </div>
        </div>
      </section>

      <FormResponsesSummary className="tod-section" responses={order.formResponses} onView={onEditResponses} />
    </div>
  )
}
