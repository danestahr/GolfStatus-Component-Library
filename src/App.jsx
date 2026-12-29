import { useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import logo from './assets/GS_Logo.svg'
import './AppNav.scss'

// Pages
import InvoiceListPage from './pages/invoices/InvoiceListPage.jsx'
import InvoiceDetailPage from './pages/invoices/InvoiceDetailPage.jsx'
import TournamentsPage from './pages/tournaments/TournamentsPage.jsx'
import TournamentOverviewPage from './pages/tournaments/overview/TournamentOverviewPage.jsx'
import SettingsPage from './pages/settings/SettingsPage.jsx'
import ScorecardListPage from './pages/scorecards/ScorecardListPage.jsx'
import ScorecardDetailPage from './pages/scorecards/ScorecardDetailPage.jsx'
import ComparisonPage from './pages/compare/ComparisonPage.jsx'
import InfiniteListPage from './pages/infinite-list/InfiniteListPage.jsx'
import ExclusionPage from './pages/exclusion/ExclusionPage.jsx'
import ExclusionPageV2 from './pages/exclusion/ExclusionPageV2.jsx'
import TournamentSchedulerListPage from './pages/scheduler/TournamentSchedulerListPage.jsx'
import TournamentSchedulerPage from './pages/scheduler/TournamentSchedulerPage.jsx'
import MessageListPage from './pages/messaging/MessageListPage.jsx'
import MessageDraftPage from './pages/messaging/MessageDraftPage.jsx'
import OrdersDraft1Page from './pages/orders/OrdersDraft1Page.jsx'
import OrdersFormsHubPage from './pages/orders-forms/OrdersFormsHubPage.jsx'
import SponsorsListPage from './pages/orders-forms/SponsorsListPage.jsx'
import TeamsListPage from './pages/orders-forms/TeamsListPage.jsx'
import EventSitePackagesListPage from './pages/orders-forms/EventSitePackagesListPage.jsx'
import TournamentSection from './pages/tournaments/overview/TournamentSection.jsx'
import EventWebsitePage from './pages/event-site/EventWebsitePage.jsx'
import ProfileOverviewPage from './pages/profile/ProfileOverviewPage.jsx'
import ProfileTournamentsPage from './pages/profile/ProfileTournamentsPage.jsx'
import ProfileSettingsPage from './pages/profile/ProfileSettingsPage.jsx'

import SignInPage from './pages/auth/SignInPage.jsx'

// To add a new prototype page:
// 1. Create the file in src/pages/
// 2. Import it here
// 3. Add a <Route> and optionally a <NavLink> in the nav

// The page content lives in `main`, not the window, so the browser's own
// scroll restoration doesn't apply — without this, navigating from a
// scrolled-down page to a new one leaves the new page's content scrolled
// too, since `main` itself never unmounts across route changes.
function ScrollToTop({ containerRef }) {
  const { pathname } = useLocation()
  useEffect(() => {
    containerRef.current?.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}

// The Event Website page (opened in its own tab from "View Website" on the
// Event Site & Packages hub — see EventSitePreviewCard.jsx) is a preview of
// what a registrant sees on the public site, so it never gets the admin
// sidebar. useLocation has to run inside <BrowserRouter>, hence this being
// split out from App() itself.
function AppShell() {
  const mainRef = useRef(null)
  const location = useLocation()
  // The tournament overview carries its own tournament-management sidebar, so
  // it replaces the prototype nav too (/tournaments/quick-start stays on the list).
  const isOverviewPage = /^\/tournaments\/(?!quick-start)[^/]+/.test(location.pathname)
  const isStandalonePage = location.pathname.startsWith('/event-site') || location.pathname.startsWith('/profile') || location.pathname.startsWith('/account-settings') || location.pathname === '/sign-in' || isOverviewPage

  return (
    <>
      <ScrollToTop containerRef={mainRef} />
      <div style={{ display: 'flex', height: '100vh' }}>

        {/* Sidebar nav */}
        {!isStandalonePage && <nav className="app-nav">
          <div className="app-nav-brand">
            <img src={logo} alt="" />
            <span>GolfStatus</span>
          </div>
          <div className="app-nav-items">
            <NavItem to="/sign-in" label="Sign In" />
            <NavItem to="/invoices" label="Invoices" />
            <NavItem to="/scorecards" label="Scorecards" />
            <NavItem to="/tournaments" label="Tournaments" />
            <NavItem to="/settings" label="Settings" />
            <NavItem to="/compare" label="Compare" />
            <NavItem to="/infinite-list" label="Infinite List" />
            <NavItem to="/exclusion" label="Exclusion V1" />
            <NavItem to="/exclusion-v2" label="Exclusion V2" />
            <NavItem to="/scheduler" label="Hole Assignments" />
            <NavItem to="/messaging" label="Messages" end />
            <NavItem to="/messaging/draft" label="Message Draft" />
            <NavItem to="/orders-forms/event-site-packages" label="Event Site & Packages" end />
            <NavItem to="/orders-forms/event-site-packages/forms" label="Edit Form Responses" />
            <NavItem to="/teams" label="Players & Teams" />
            <NavItem to="/sponsors" label="Sponsors" />
            <NavItem to="/orders" label="Orders & Payouts" />
          </div>
        </nav>}

        {/* Page content */}
        <main ref={mainRef} style={{ flex: 1, background: isStandalonePage ? '#fff' : '#f7f7f7', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          <Routes>
            <Route path="/" element={<InvoiceListPage />} />
            <Route path="/sign-in" element={<SignInPage />} />
            <Route path="/invoices" element={<InvoiceListPage />} />
            <Route path="/invoices/:id" element={<InvoiceDetailPage />} />
            <Route path="/scorecards" element={<ScorecardListPage />} />
            <Route path="/scorecards/:id" element={<ScorecardDetailPage />} />
            <Route path="/tournaments" element={<TournamentsPage />} />
            <Route path="/tournaments/quick-start/*" element={<TournamentsPage />} />
            <Route path="/tournaments/:tournamentId" element={<TournamentOverviewPage />} />
            <Route path="/tournaments/:tournamentId/checklist" element={<TournamentOverviewPage />} />
            <Route path="/tournaments/:tournamentId/event-site-packages" element={<TournamentSection activeId="event-site"><EventSitePackagesListPage /></TournamentSection>} />
            <Route path="/tournaments/:tournamentId/event-site-packages/forms" element={<TournamentSection activeId="event-site"><EventSitePackagesListPage /></TournamentSection>} />
            <Route path="/tournaments/:tournamentId/event-site-packages/forms/:formId" element={<TournamentSection activeId="event-site"><EventSitePackagesListPage /></TournamentSection>} />
            <Route path="/tournaments/:tournamentId/event-site-packages/forms/:formId/responses" element={<TournamentSection activeId="event-site"><EventSitePackagesListPage /></TournamentSection>} />
            <Route path="/tournaments/:tournamentId/event-site-packages/homepage" element={<TournamentSection activeId="event-site"><EventSitePackagesListPage /></TournamentSection>} />
            <Route path="/tournaments/:tournamentId/event-site-packages/homepage/:homepageSectionId" element={<TournamentSection activeId="event-site"><EventSitePackagesListPage /></TournamentSection>} />
            <Route path="/tournaments/:tournamentId/event-site-packages/website-colors" element={<TournamentSection activeId="event-site"><EventSitePackagesListPage /></TournamentSection>} />
            <Route path="/tournaments/:tournamentId/event-site-packages/color-exploration" element={<TournamentSection activeId="event-site"><EventSitePackagesListPage /></TournamentSection>} />
            <Route path="/tournaments/:tournamentId/event-site-packages/pages" element={<TournamentSection activeId="event-site"><EventSitePackagesListPage /></TournamentSection>} />
            <Route path="/tournaments/:tournamentId/event-site-packages/packages" element={<TournamentSection activeId="event-site"><EventSitePackagesListPage /></TournamentSection>} />
            <Route path="/tournaments/:tournamentId/event-site-packages/packages/category/:categoryKey" element={<TournamentSection activeId="event-site"><EventSitePackagesListPage /></TournamentSection>} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/compare" element={<ComparisonPage />} />
            <Route path="/infinite-list" element={<InfiniteListPage />} />
            <Route path="/exclusion" element={<ExclusionPage />} />
            <Route path="/exclusion-v2" element={<ExclusionPageV2 />} />
            <Route path="/scheduler" element={<TournamentSchedulerListPage />} />
            <Route path="/scheduler/:tournamentId" element={<TournamentSchedulerPage />} />
            <Route path="/messaging" element={<MessageListPage />} />
            <Route path="/messaging/draft" element={<MessageDraftPage />} />
            <Route path="/orders-forms" element={<OrdersFormsHubPage />} />
            <Route path="/sponsors" element={<SponsorsListPage />} />
            <Route path="/teams" element={<TeamsListPage />} />
            <Route path="/orders-forms/event-site-packages" element={<EventSitePackagesListPage />} />
            <Route path="/orders-forms/event-site-packages/forms" element={<EventSitePackagesListPage />} />
            <Route path="/orders-forms/event-site-packages/forms/:formId" element={<EventSitePackagesListPage />} />
            <Route path="/orders-forms/event-site-packages/forms/:formId/responses" element={<EventSitePackagesListPage />} />
            <Route path="/orders-forms/event-site-packages/homepage" element={<EventSitePackagesListPage />} />
            <Route path="/orders-forms/event-site-packages/homepage/:homepageSectionId" element={<EventSitePackagesListPage />} />
            <Route path="/orders-forms/event-site-packages/website-colors" element={<EventSitePackagesListPage />} />
            <Route path="/orders-forms/event-site-packages/color-exploration" element={<EventSitePackagesListPage />} />
            <Route path="/orders-forms/event-site-packages/pages" element={<EventSitePackagesListPage />} />
            <Route path="/orders-forms/event-site-packages/packages" element={<EventSitePackagesListPage />} />
            <Route path="/orders-forms/event-site-packages/packages/category/:categoryKey" element={<EventSitePackagesListPage />} />
            <Route path="/orders" element={<OrdersDraft1Page />} />
            <Route path="/orders/:id" element={<OrdersDraft1Page />} />
            <Route path="/orders/:id/responses" element={<OrdersDraft1Page />} />
            <Route path="/event-site/*" element={<EventWebsitePage />} />
            <Route path="/profile" element={<ProfileOverviewPage />} />
            <Route path="/account-settings" element={<ProfileSettingsPage />} />
            <Route path="/profile/tournaments" element={<ProfileTournamentsPage />} />
            <Route path="/profile/tournaments/:tournamentId" element={<ProfileTournamentsPage />} />
            <Route path="/profile/tournaments/:tournamentId/:screen" element={<ProfileTournamentsPage />} />
            <Route path="/profile/tournaments/:tournamentId/:screen/:sub" element={<ProfileTournamentsPage />} />
          </Routes>
        </main>

      </div>
    </>
  )
}

function NavItem({ to, label, end }) {
  return (
    <NavLink to={to} end={end} className={({ isActive }) => `app-nav-item${isActive ? ' app-nav-item--active' : ''}`}>
      <span>{label}</span>
    </NavLink>
  )
}
