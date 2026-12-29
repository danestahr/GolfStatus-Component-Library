import { faChevronRight, faCog, faEye } from '@fortawesome/free-solid-svg-icons'
import { useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import avatar from '../../assets/profile/avatar.png'
import checkInAvatar from '../../assets/avatar-sample.png'
import iconAdmin from '../../assets/profile/app-admin.svg'
import iconOrgManagement from '../../assets/profile/app-org-management.svg'
import iconTournamentManagement from '../../assets/profile/app-tournament-management.svg'
import iconMarketplace from '../../assets/profile/app-marketplace.svg'
import iconKnowledgeBase from '../../assets/profile/app-knowledge-base.svg'
import iconPartnerDashboard from '../../assets/profile/app-partner-dashboard.svg'
import ProfileShell from './ProfileShell.jsx'
import './ProfileOverviewPage.scss'

const APPS = [
  { id: 'admin', label: 'GolfStatus Admin', icon: iconAdmin },
  { id: 'org', label: 'Organization Management', icon: iconOrgManagement },
  { id: 'tournament', label: 'Tournament Management', icon: iconTournamentManagement },
  { id: 'marketplace', label: 'Marketplace', icon: iconMarketplace },
  { id: 'knowledge-base', label: 'Knowledge Base', icon: iconKnowledgeBase },
  { id: 'partner', label: 'Partner Dashboard', icon: iconPartnerDashboard },
]

const SCORECARDS = [
  { id: 's1', score: 72, toPar: 'E', course: 'Pine Valley', date: 'Nov 5, 2026', points: 42 },
  { id: 's2', score: 78, toPar: '+6', course: 'Barton Creek', date: 'Apr 18, 2026', points: 31 },
  { id: 's3', score: 69, toPar: '-3', course: 'Oak Hollow', date: 'Aug 7, 2026', points: 55 },
  { id: 's4', score: 74, toPar: '+2', course: 'Cedar Ridge', date: 'Oct 3, 2026', points: 38 },
]

const CHECK_INS = [
  { id: 'c1', name: 'First Last', facility: 'Pine Valley', date: 'Nov 5, 2026', message: 'Great round today!', points: 25 },
  { id: 'c2', name: 'First Last', facility: 'Barton Creek', date: 'Apr 18, 2026', message: 'Checked in for the scramble', points: 25 },
  { id: 'c3', name: 'First Last', facility: 'Cedar Ridge', date: 'Aug 7, 2026', message: 'Member-guest day one', points: 25 },
]

// A section's title row with the "view all" link on the right.
function SectionHeader({ title, onViewAll }) {
  return (
    <div className="po-section-header">
      <h2>{title}</h2>
      <button type="button" className="po-view-all" onClick={onViewAll}>
        <span>View all</span>
        <FontAwesomeIcon icon={faChevronRight} />
      </button>
    </div>
  )
}

// /profile — the signed-in person's home: hero, then Apps, Scorecards and
// Check Ins previews, each linking out to its full page.
export default function ProfileOverviewPage() {
  const navigate = useNavigate()
  return (
    <ProfileShell activeId="overview">
      <div className="po-hero">
        <img className="po-hero-avatar" src={avatar} alt="" />
        <div className="po-hero-text">
          <div className="po-hero-name">First Last</div>
          <div className="po-hero-email">firstlast@gmail.com</div>
        </div>
        <button type="button" className="po-hero-settings" aria-label="Settings" onClick={() => navigate('/account-settings')}>
          <FontAwesomeIcon icon={faCog} />
        </button>
      </div>

      <section className="po-section">
        <SectionHeader title="Apps" />
        <div className="po-tiles">
          {APPS.map(app => (
            <div key={app.id} className="po-tile po-tile--app">
              <img src={app.icon} alt="" />
              <div className="po-tile-label">{app.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="po-section">
        <SectionHeader title="Scorecards" />
        <div className="po-tiles">
          {SCORECARDS.map(card => (
            <div key={card.id} className="po-tile po-tile--score">
              <div className="po-score-row">
                <div className="po-score">
                  <span className="po-score-total">{card.score}</span>
                  <span className="po-score-par">{card.toPar}</span>
                </div>
                <div className="po-visible">
                  <FontAwesomeIcon icon={faEye} />
                  <span>Visible</span>
                </div>
              </div>
              <div>
                <div className="po-score-course">{card.course}</div>
                <div className="po-muted">{card.date}</div>
              </div>
              <div className="po-muted">{card.points} Points Earned</div>
            </div>
          ))}
        </div>
      </section>

      <section className="po-section">
        <SectionHeader title="Check Ins" />
        <div>
          {CHECK_INS.map(c => (
            <div key={c.id} className="po-checkin">
              <img className="po-checkin-avatar" src={checkInAvatar} alt="" />
              <div className="po-checkin-info">
                <div className="po-checkin-name">{c.name}</div>
                <div>
                  <div className="po-muted">{c.facility}</div>
                  <div className="po-muted">{c.date}</div>
                </div>
                <div className="po-muted">{c.message}</div>
              </div>
              <div className="po-muted po-checkin-points">{c.points} Points Earned</div>
            </div>
          ))}
        </div>
      </section>
    </ProfileShell>
  )
}
