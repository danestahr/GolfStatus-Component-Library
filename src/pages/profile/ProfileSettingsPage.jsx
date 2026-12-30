import { useEffect, useRef, useState } from 'react'
import { faChevronRight } from '@fortawesome/free-solid-svg-icons'
import GSButton from '../../gs-lib/components/gs-button'
import GSActionBar from '../../gs-lib/components/gs-action-bar'
import ProfileShell from './ProfileShell.jsx'
import TwoFactorPanel from './two-factor/TwoFactorPanel.jsx'
import { getStatus, peekStatus } from '../../data/twoFactorService'
import { COPY } from '../../data/twoFactorCopy'
import './ProfileSettingsPage.scss'

// A row's optional `description` renders under its label.
const SETTINGS = [
  { id: 'edit-profile', label: 'Edit Profile' },
  { id: 'change-password', label: 'Change Password' },
  { id: 'payment-methods', label: 'Payment Methods' },
  { id: 'two-factor', label: COPY.title },
]

// /account-settings — "Settings & Preferences": a list of account areas,
// each a full-width row with a trailing chevron button.
export default function ProfileSettingsPage() {
  const [twoFactorStatus, setTwoFactorStatus] = useState(peekStatus)
  const [panelOpen, setPanelOpen] = useState(false)
  const listRef = useRef(null)
  const openerRef = useRef(null)

  const refreshStatus = () => getStatus().then(setTwoFactorStatus)
  useEffect(() => { refreshStatus() }, [])

  // While the panel is open the list behind it can't be focused; closing
  // hands focus back to the button that opened it.
  useEffect(() => {
    if (listRef.current) listRef.current.inert = panelOpen
    if (!panelOpen) openerRef.current?.focus()
  }, [panelOpen])

  const open = (id, row) => {
    if (id !== 'two-factor') return
    openerRef.current = row.querySelector('gs-button')
    setPanelOpen(true)
  }

  const description = id => {
    if (id !== 'two-factor' || !twoFactorStatus) return null
    return twoFactorStatus.enabled ? COPY.enabled : COPY.notEnabled
  }

  return (
    <ProfileShell activeId="settings">
      <div className="ps-header">
        <GSActionBar type="x-large-pad H3" header="Settings & Preferences" />
      </div>
      <div className="ps-list" ref={listRef}>
        {SETTINGS.map(item => (
          <div key={item.id} className="ps-row" onClick={e => open(item.id, e.currentTarget)}>
            <div className="ps-row-label">
              <div>{item.label}</div>
              {description(item.id) && <div className="ps-row-description">{description(item.id)}</div>}
            </div>
            {/* A click bubbles to the row; Enter and Space call onClick with no event */}
            <GSButton buttonIcon={faChevronRight} type="transparent" isFocusable onClick={e => !e && open(item.id, listRef.current.children[SETTINGS.indexOf(item)])} />
          </div>
        ))}
      </div>
      <TwoFactorPanel
        isOpen={panelOpen}
        onClose={() => setPanelOpen(false)}
        status={twoFactorStatus}
        onStatusChange={refreshStatus}
      />
    </ProfileShell>
  )
}
