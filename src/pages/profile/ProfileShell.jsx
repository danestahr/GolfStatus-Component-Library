import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { faBars } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import logo from '../../assets/GS_Logo.svg'
import avatar from '../../assets/avatar-sample.png'
import './ProfileShell.scss'

// Base path for the whole profile area — every profile page lives under it
// (/profile is the overview, then /profile/<page>).
export const PROFILE_BASE = '/profile'

// The profile nav. `to` is the path under PROFILE_BASE ('' is the root);
// items without one aren't built yet. Pages get added here as they're built.
export const PROFILE_NAV_ITEMS = [
  { id: 'overview', label: 'Overview', to: '' },
  { id: 'apps', label: 'Apps' },
  { id: 'tournaments', label: 'Tournaments', to: '/tournaments' },
  { id: 'scorecards', label: 'Scorecards' },
  { id: 'check-ins', label: 'Check Ins' },
  { id: 'settings', label: 'Settings & Preferences', href: '/account-settings' },
]

// Shell for every page in the profile area: black left rail (a drawer under
// 900px, opened from a top bar) beside the page itself. Wrap each profile
// page in <ProfileShell> from its route, passing `activeId` to highlight its
// nav item. Mirrors the tournament-management shell (TournamentSection).
export default function ProfileShell({ activeId, userName = 'First Last', children }) {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  // `href` is an absolute path outside PROFILE_BASE (e.g. /account-settings).
  const go = item => {
    setMenuOpen(false)
    if (item.href) navigate(item.href)
    else if (item.to != null) navigate(`${PROFILE_BASE}${item.to}`)
  }

  return (
    <div className="pf-page">
      {menuOpen && <div className="pf-overlay" onClick={() => setMenuOpen(false)} />}
      <nav className={`pf-nav${menuOpen ? ' pf-nav--open' : ''}`}>
        <div className="pf-brand">
          <img src={logo} alt="" />
          <span>My Profile</span>
        </div>

        <div className="pf-user-name">{userName}</div>

        <div className="pf-items">
          {PROFILE_NAV_ITEMS.map(item => (
            <button
              key={item.id}
              type="button"
              className={`pf-item${item.id === activeId ? ' pf-item--active' : ''}`}
              onClick={() => go(item)}
            >
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <button type="button" className="pf-signout" onClick={() => navigate('/sign-in')}>
          <img src={avatar} alt="" />
          <span>Sign Out</span>
        </button>
      </nav>

      <div className="pf-main">
        <header className="pf-topbar">
          <img src={logo} alt="" />
          <span>My Profile</span>
          <button type="button" aria-label="Menu" onClick={() => setMenuOpen(true)}>
            <FontAwesomeIcon icon={faBars} />
          </button>
        </header>
        {children}
      </div>
    </div>
  )
}
