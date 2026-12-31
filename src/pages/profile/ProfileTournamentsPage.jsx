import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppSidePanel from '../../components/AppSidePanel.jsx'
import FullListPage, { FullListRow, FullListRowText } from '../../components/full-list/FullListPage.jsx'
import { TOURNAMENTS } from '../../data/mockTournaments'
import { BANNER_PRESETS } from '../../data/bannerPresets'
import eventHero from '../../assets/event-hero.png'
import defaultImage from '../../assets/default-tournament-image.jpg'
import { faCircleUser, faCog, faExternalLinkSquareAlt, faLock } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import ProfileShell from './ProfileShell.jsx'
import UnsavedAnswerBanner from '../../components/orders/UnsavedAnswerBanner.jsx'
import TournamentOrderDetails from './TournamentOrderDetails.jsx'
import EditOrderForm from './EditOrderForm.jsx'
import TournamentDetailsV2 from './TournamentDetailsV2.jsx'
import RoundScorecard from './RoundScorecard.jsx'
import { roundScores } from '../../data/roundScores.js'
import TournamentTeamOverview from './TournamentTeamOverview.jsx'
import EditTeamFields from './EditTeamFields.jsx'
import EditPlayerForm from './EditPlayerForm.jsx'
import RemovePlayerConfirm from './RemovePlayerConfirm.jsx'
import ProfileFormResponses from './ProfileFormResponses.jsx'
import SponsorOverview from './SponsorOverview.jsx'
import EditSponsorForm from './EditSponsorForm.jsx'
import { orders as mockOrders } from '../../data/mockOrders.js'
import { registeredTeams } from '../../data/mockTeams.js'
import './ProfileTournamentsPage.scss'
import { saveDetails, useTournamentDetails } from '../../data/profileTournamentStore'

// Whether a draft differs from what's saved; no draft means nothing changed.
// Compared by value for lists (players), by reference for uploaded files.
const isDirty = (draft, saved) =>
  !!draft && Object.keys(draft).some(k => (Array.isArray(draft[k]) ? JSON.stringify(draft[k]) !== JSON.stringify(saved[k]) : draft[k] !== saved[k]))

// /profile/tournaments — the tournaments the signed-in person plays in.
// Tournament details screen: V2 (the summary-sections layout). V1 was removed;
// it's in git history if pieces are needed. URL: .../:tournamentId/details-v2
const DETAILS = { 'details-v2': TournamentDetailsV2 }
const FALLBACK_DETAILS = 'details-v2'

// The panel is one AppSidePanel that swaps screens by URL, never stacking:
//   .../:tournamentId/details-v2                  tournament summary
//   .../:tournamentId/team                      team overview
//   .../:tournamentId/team/edit-team            edit team form
//   .../:tournamentId/sponsor                   sponsor overview
//   .../:tournamentId/sponsor/edit-sponsor      edit sponsor form
//   .../:tournamentId/sponsor/sponsor-forms     sponsor form responses
//   .../:tournamentId/team/edit-player-:id      edit player form (-new adds one)
//   .../:tournamentId/team/remove-player-:id    remove player confirmation
//   .../:tournamentId/team/scorecard-:id         a round's scorecard (Save / Cancel)
//   .../:tournamentId/team/team-forms           team forms
//   .../:tournamentId/team/player-forms-:id     player forms

// The team's form responses come from the same mock team/order the Players &
// Teams page (/teams) uses; profile players map onto its roster by position.
const DEFAULT_RESPONSES_TEAM = registeredTeams[0]

// The tournaments this profile is part of, each with its own image. `roles`
// says how: 'playing' (registered to play, user-circle icon) and/or 'managing'
// (manages the event, cog icon). Swap the images here when the real ones arrive.
const NO_TEAM = {
  id: 'none',
  team: { name: '', adjustment: '', code: '', contactNames: '', checkedIn: false },
  contact: { fullName: '', email: '', phone: '', textUpdates: false },
  players: [],
}

const PROFILE_TOURNAMENTS = [
  { ...TOURNAMENTS[0], roles: ['playing'], image: eventHero, location: 'Pine Valley, NJ', banner: BANNER_PRESETS[0]?.src },
  { ...TOURNAMENTS[1], roles: ['playing'], image: defaultImage, location: 'Austin, TX', banner: BANNER_PRESETS[1]?.src },
  // Several teams, sponsors and orders (see PROFILE_TOURNAMENT_DETAILS_BY_ID).
  { ...TOURNAMENTS[3], roles: ['playing'], image: eventHero, location: 'Scottsdale, AZ', banner: BANNER_PRESETS[2]?.src },
  // The only event with a Pro on a team (see 'pro-am' in mockProfileTournamentDetails.js).
  { id: 'pro-am', startISO: '2026-09-19', name: 'Pro-Am Championship', organization: 'Pine Valley Golf Club', dates: 'Sep 19, 2026', course: 'Pine Valley', status: 'completed', rounds: 2, teams: 30, hasBanner: true, roles: ['playing'], image: eventHero, location: 'Pine Valley, NJ', banner: BANNER_PRESETS[0]?.src },
  // One event per role scenario, on real tournaments so "Manage Tournament"
  // can open their overview (/tournaments/:id): managing only (Charity Classic)
  // and playing + managing (Fall Fore Kids).
  { ...TOURNAMENTS[2], roles: ['managing'], image: defaultImage, location: 'Dallas, TX', banner: BANNER_PRESETS[1]?.src },
  { ...TOURNAMENTS[4], roles: ['playing', 'managing'], image: eventHero, location: 'Austin, TX', banner: BANNER_PRESETS[2]?.src },
  // A finished event with a team, sponsor and order: view only.
  { id: 'winter-classic', startISO: '2026-12-05', name: 'Winter Classic', organization: 'Pine Valley Golf Club', dates: 'Dec 5, 2026', course: 'Pine Valley', status: 'completed', rounds: 1, teams: 18, hasBanner: true, roles: ['playing'], image: eventHero, location: 'Pine Valley, NJ', banner: BANNER_PRESETS[2]?.src },
  // Roster sizes: one team of 1 … 6 players each (see 'ppt-N' in mockProfileTournamentDetails.js).
  ...[1, 2, 3, 4, 5, 6].map((n, i) => ({
    id: `ppt-${n}`,
    startISO: `2027-01-${n + 9}`,
    name: `${n} Player${n > 1 ? 's' : ''} Per Team`,
    organization: 'Roster Test League',
    dates: `Jan ${n + 9}, 2027`,
    course: 'Pine Valley',
    status: 'active',
    rounds: 2,
    teams: 12,
    hasBanner: true,
    roles: ['playing'],
    image: i % 2 ? defaultImage : eventHero,
    location: 'Pine Valley, NJ',
    banner: BANNER_PRESETS[i % 3]?.src,
  })),
  // Test fixtures: every empty state, every error state, and long text.
  { id: 'empty-states', startISO: '2027-02-01', name: 'All Empty States', organization: 'Test Fixtures', dates: 'Feb 1, 2027', course: 'Pine Valley', status: 'draft', rounds: 0, teams: 0, hasBanner: false, roles: ['playing'], image: defaultImage, location: 'Nowhere, NJ' },
  { id: 'error-states', startISO: '2027-02-08', name: 'All Error States', organization: 'Test Fixtures', dates: 'Feb 8, 2027', course: 'Pine Valley', status: 'active', rounds: 2, teams: 1, hasBanner: false, roles: ['playing'], image: defaultImage, location: 'Nowhere, NJ' },
  // Which of team / sponsor / order a person has: only the sections they have show.
  ...[
    ['team-order', 'Team + Order', 'Jul 6, 2027', '2027-07-06'],
    ['team-sponsor', 'Team + Sponsor', 'Jul 13, 2027', '2027-07-13'],
    ['sponsor-order', 'Sponsor + Order', 'Jul 13, 2027', '2027-07-13'],
    ['order-only', 'Order Only (Mulligans)', 'Jul 20, 2027', '2027-07-20'],
    ['team-only', 'Team Only (4 Players)', 'Jul 27, 2027', '2027-07-27'],
    ['sponsor-only', 'Sponsor Only', 'Aug 3, 2027', '2027-08-03'],
  ].map(([id, name, dates, startISO], i) => ({
    id,
    startISO,
    name,
    organization: 'Test Fixtures',
    dates,
    course: 'Pine Valley',
    status: 'active',
    rounds: 2,
    teams: 12,
    hasBanner: true,
    roles: ['playing'],
    image: i % 2 ? defaultImage : eventHero,
    location: 'Pine Valley, NJ',
    banner: BANNER_PRESETS[i % 3]?.src,
  })),
  { id: 'long-names', startISO: '2027-02-15', name: 'The Annual Greater Metropolitan Golfers Association Charity Invitational Championship', organization: 'The Greater Metropolitan Golfers Association Foundation', dates: 'Feb 15, 2027 - Feb 17, 2027', course: 'Pine Valley', status: 'active', rounds: 2, teams: 1, hasBanner: true, roles: ['playing'], image: eventHero, location: 'Pine Valley, NJ', banner: BANNER_PRESETS[1]?.src },
]

// Managing-only: no team / sponsor / order of their own, so the row opens the
// tournament overview directly instead of the profile summary.
const isManagingOnly = t => t.roles.includes('managing') && !t.roles.includes('playing')

export default function ProfileTournamentsPage() {
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  // The open tournament lives in the URL (/profile/tournaments/:tournamentId),
  // so the list stays mounted behind the panel. The last one is kept so the
  // panel's content doesn't blank out while it slides closed.
  const { tournamentId, screen: urlScreen, sub: urlSub } = useParams()
  const lastOpen = useRef(null)
  // The panel body never unmounts, so each screen swap would otherwise keep
  // the previous screen's scroll position; reset it to the top.
  const panelBodyRef = useRef(null)
  useEffect(() => {
    if (panelBodyRef.current) panelBodyRef.current.scrollTop = 0
  }, [tournamentId, urlScreen, urlSub])
  const lastRoute = useRef({})
  if (tournamentId) {
    lastOpen.current = PROFILE_TOURNAMENTS.find(t => t.id === tournamentId) ?? null
    const [routeScreen, routeEntity] = (urlScreen ?? '').split('~')
    lastRoute.current = { screen: urlScreen ? routeScreen : urlScreen, entityId: routeEntity, sub: urlSub }
  }
  const open = lastOpen.current
  const { screen, entityId } = lastRoute.current
  // A finished tournament is view only: its edit screens fall back to the
  // screen they belong to, even from a typed or bookmarked URL.
  const locked = open?.status === 'completed'
  const routeSub = lastRoute.current.sub
  // ".../order/:id~edit" drops to that order; team and sponsor edit screens
  // drop to their overview.
  const sub = !locked ? routeSub : /^(edit-|remove-)/.test(routeSub ?? '') ? undefined : routeSub?.replace(/~edit$/, '')
  const allDetails = useTournamentDetails(open?.id)
  // A tournament can have several teams and sponsors; the team / sponsor
  // screens (.../team~:teamId, .../sponsor~:sponsorId) work on the one in the
  // URL. `details` is the tournament with that team's team / contact /
  // players and that sponsor lifted to the top level, which is where the
  // screens below read them.
  // A tournament may have no team at all (sponsor / order only): a blank
  // stand-in keeps the team screens' reads safe — nothing links to them.
  const teamEntry = allDetails.teams.find(t => t.id === entityId) ?? allDetails.teams[0] ?? NO_TEAM
  const sponsorEntry = allDetails.sponsors.find(sp => sp.id === entityId) ?? allDetails.sponsors[0]
  // Only the rounds this team plays (all of them unless the team lists
  // roundIds) and has a hole for — a round is assigned or it isn't.
  const teamRounds = (allDetails.rounds ?? []).filter(r => r.hole && (!teamEntry.roundIds || teamEntry.roundIds.includes(r.id)))
  const details = { ...allDetails, rounds: teamRounds, team: teamEntry.team, contact: teamEntry.contact, players: teamEntry.players, sponsor: sponsorEntry }
  const teamFull = details.players.length >= details.playersPerTeam
  const teamBase = `/profile/tournaments/${open?.id}/team~${teamEntry.id}`
  const sponsorBase = `/profile/tournaments/${open?.id}/sponsor~${sponsorEntry?.id}`
  // Writes back into the open team's / sponsor's own entry in the lists.
  const saveTeamEntry = patch =>
    saveDetails(open.id, { teams: allDetails.teams.map(t => (t.id === teamEntry.id ? { ...t, ...patch } : t)) })
  const saveSponsorEntry = fields =>
    saveDetails(open.id, { sponsors: allDetails.sponsors.map(sp => (sp.id === sponsorEntry.id ? { ...sp, ...fields } : sp)) })

  // Edit Team draft. Lives here, not in the form, so it survives hopping to
  // an edit-player screen and back; null means "not editing" (the form then
  // starts from what's saved). Cleared on Save / Cancel.
  const [teamDraft, setTeamDraft] = useState(null)
  // Set when Back / Cancel / close was pressed with unsaved edits.
  const [leaving, setLeaving] = useState(null)
  useEffect(() => setLeaving(null), [tournamentId, urlScreen, urlSub])
  // The form-responses screen's unsaved answer, reported by the list itself.
  const responsesEdit = useRef(null)

  // Round scorecards: the scores saved per team + round, and the draft being
  // edited on the open scorecard (null when not editing).
  // Scorecards are view only: the scores shown come from the round's results.
  const scoresOf = round => roundScores(undefined, details.team, details.players, round)
  const savedTeamDraft = {
    name: details.team.name,
    fullName: details.contact.fullName,
    email: details.contact.email,
    phone: details.contact.phone,
    textUpdates: details.contact.textUpdates,
    players: details.players,
  }
  const draft = teamDraft ?? savedTeamDraft

  // Form responses, answered inline — kept here so team and player screens
  // share the same answers while the panel is open.
  const [responseOrders, setResponseOrders] = useState(mockOrders)
  const saveResponseAnswer = (orderId, responseIndex, answerIndex, value) =>
    setResponseOrders(prev =>
      prev.map(o =>
        o.id !== orderId
          ? o
          : {
              ...o,
              formResponses: o.formResponses.map((entry, i) =>
                i !== responseIndex
                  ? entry
                  : { ...entry, answers: entry.answers.map((a, j) => (j === answerIndex ? { ...a, value, editedAt: new Date().toISOString() } : a)) }
              ),
            }
      )
    )
  const RESPONSES_TEAM = registeredTeams.find(t => t.teamName === teamEntry.responsesTeamName) ?? DEFAULT_RESPONSES_TEAM
  const responsesOrder = responseOrders.find(o => o.id === RESPONSES_TEAM.orderId)
  // What the team and sponsor screens summarize: the same answers their Form
  // Responses screens list.
  const teamResponses = responsesOrder?.formResponses.filter(r => r.packageName === RESPONSES_TEAM.packageName && ['team', 'player'].includes(r.fillLevel))
  const sponsorResponses = responseOrders
    .find(o => o.id === sponsorEntry?.responsesOrderId)
    ?.formResponses.filter(r => r.fillLevel === 'sponsor' && (!sponsorEntry.responsesPackageName || r.packageName === sponsorEntry.responsesPackageName))

  // Edit Order draft — same convention. Which order is open comes from the
  // URL: .../order/:orderId, .../order/:orderId~edit, .../order/:orderId~responses.
  const [orderDraft, setOrderDraft] = useState(null)
  const [orderId, orderMode] = screen === 'order' && sub ? sub.split('~') : []
  const orderRecord = details.orders.find(o => o.id === orderId)
  const orderResponses = responseOrders.find(o => o.id === orderId)
  // The saved order, with the answers as they stand in the open panel.
  const fullOrder = orderRecord && { ...orderRecord, formResponses: orderResponses?.formResponses ?? orderRecord.formResponses }
  const [buyerFirst, ...buyerRest] = (orderRecord?.buyerName ?? '').split(' ')
  const savedOrderDraft = {
    companyName: orderRecord?.companyName ?? '',
    firstName: buyerFirst ?? '',
    lastName: buyerRest.join(' '),
    email: orderRecord?.email ?? '',
    phone: orderRecord?.phone ?? '',
    textUpdates: !!orderRecord?.textUpdates,
  }
  const oDraft = orderDraft ?? savedOrderDraft
  const goOrder = () => {
    setOrderDraft(null)
    navigate(`${base}/order/${orderId}`)
  }
  const saveOrder = () => {
    if (!oDraft.firstName.trim() || !oDraft.lastName.trim() || !oDraft.email.trim() || !oDraft.phone.trim()) return false
    const { firstName, lastName, ...fields } = oDraft
    saveDetails(open.id, {
      orders: details.orders.map(o => (o.id === orderId ? { ...o, ...fields, buyerName: `${firstName.trim()} ${lastName.trim()}` } : o)),
    })
    goOrder()
    return true
  }

  // Edit Sponsor draft — the same convention again. Image URLs (the
  // sponsor-image files) save; an uploaded File only lives in the draft.
  const [sponsorDraft, setSponsorDraft] = useState(null)
  const savedSponsorDraft = {
    name: details.sponsor?.name,
    website: details.sponsor?.website,
    message: details.sponsor?.message ?? '',
    contactName: details.sponsor?.contactName ?? 'First Last',
    contactEmail: details.sponsor?.contactEmail ?? 'email@emailaddress.com',
    contactPhone: details.sponsor?.contactPhone ?? '(000) 000-0000',
    textUpdates: !!details.sponsor?.textUpdates,
    image: details.sponsor?.image ?? null,
    appImage: details.sponsor?.appImage ?? null,
  }
  const sDraft = sponsorDraft ?? savedSponsorDraft
  const goSponsor = () => {
    setSponsorDraft(null)
    navigate(`${sponsorBase}`)
  }
  const saveSponsor = () => {
    if (!sDraft.name.trim() || !sDraft.contactName.trim() || !sDraft.contactEmail.trim()) return false
    // Only image URLs can be saved (a File can't go in the store).
    const { image, appImage, ...fields } = sDraft
    saveSponsorEntry({
      ...fields,
      ...(typeof image === 'string' || image === null ? { image: image ?? undefined } : {}),
      ...(typeof appImage === 'string' || appImage === null ? { appImage: appImage ?? undefined } : {}),
    })
    goSponsor()
    return true
  }

  // Add / Edit Player draft — same convention as the team draft above.
  const BLANK_PLAYER = { firstName: '', lastName: '', email: '', phone: '', textUpdates: false, mainContact: false, ghin: '', notes: '' }
  const [playerDraft, setPlayerDraft] = useState(null)
  const playerId = sub?.startsWith('edit-player-') ? sub.slice('edit-player-'.length) : sub?.startsWith('remove-player-') ? sub.slice('remove-player-'.length) : null
  const isNewPlayer = playerId === 'new'
  const targetPlayer = details.players.find(p => p.id === playerId)
  const savedPlayerDraft = targetPlayer
    ? {
        firstName: targetPlayer.firstName ?? targetPlayer.name.split(' ')[0] ?? '',
        lastName: targetPlayer.lastName ?? targetPlayer.name.split(' ').slice(1).join(' '),
        email: targetPlayer.email ?? '',
        phone: targetPlayer.phone ?? '',
        textUpdates: !!targetPlayer.textUpdates,
        mainContact: !!targetPlayer.mainContact,
        ghin: targetPlayer.ghin ?? '',
        notes: targetPlayer.notes ?? '',
      }
    : BLANK_PLAYER
  const pDraft = playerDraft ?? savedPlayerDraft
  const base = `/profile/tournaments/${open?.id}`
  const Details = DETAILS[screen] ?? DETAILS[FALLBACK_DETAILS]
  const closePanel = () => {
    setTeamDraft(null)
    setPlayerDraft(null)
    setSponsorDraft(null)
    setOrderDraft(null)
    navigate('/profile/tournaments')
  }

  // The open screen's unsaved edit, if any: how to save it and drop it.
  const pendingEdit = () => {
    if (responsesEdit.current) return responsesEdit.current
    if (screen === 'team' && sub === 'edit-team' && teamDirty) return { save: saveTeam, discard: () => setTeamDraft(null) }
    if (screen === 'team' && sub?.startsWith('edit-player-') && isDirty(playerDraft, savedPlayerDraft)) return { save: savePlayer, discard: () => setPlayerDraft(null) }
    if (screen === 'sponsor' && sub === 'edit-sponsor' && isDirty(sponsorDraft, savedSponsorDraft)) return { save: saveSponsor, discard: () => setSponsorDraft(null) }
    if (screen === 'order' && orderMode === 'edit' && isDirty(orderDraft, savedOrderDraft)) return { save: saveOrder, discard: () => setOrderDraft(null) }
    return null
  }
  // Leaves the screen, unless there are edits to save or discard first.
  const guard = (leave, closing = false) => () => (pendingEdit() ? setLeaving({ leave, closing }) : leave())
  const saveAndLeave = () => {
    // The edit screens' saves move on by themselves; saving a form answer
    // doesn't, so finish leaving here.
    const fromResponses = !!responsesEdit.current
    if (pendingEdit()?.save() === false) return
    setLeaving(null)
    if (leaving.closing) closePanel()
    else if (fromResponses) leaving.leave()
  }
  const discardAndLeave = () => {
    pendingEdit()?.discard()
    setLeaving(null)
    leaving.leave()
  }

  let panelTitle = open?.name
  let panelBack = closePanel
  let panelBody = null
  let panelActions
  const saveTeam = () => {
    saveTeamEntry({
      team: { ...details.team, name: draft.name },
      contact: { fullName: draft.fullName, email: draft.email, phone: draft.phone, textUpdates: draft.textUpdates },
      players: draft.players,
    })
    setTeamDraft(null)
    navigate(`${teamBase}`)
    return true
  }
  const cancelTeam = () => {
    setTeamDraft(null)
    navigate(`${teamBase}`)
  }
  // A player screen opened from a half-edited team goes back to that edit.
  const teamDirty = isDirty(teamDraft, savedTeamDraft)
  const goTeam = () => {
    setPlayerDraft(null)
    navigate(teamDirty ? `${teamBase}/edit-team` : teamBase)
  }
  const savePlayer = () => {
    const firstName = pDraft.firstName.trim()
    const lastName = pDraft.lastName.trim()
    if (!firstName || !lastName) return false
    const player = {
      ...(targetPlayer ?? { id: `p${Date.now()}`, handicap: '+1.3/1 ADJ - GHIN' }),
      ...pDraft,
      firstName,
      lastName,
      name: `${firstName} ${lastName}`,
    }
    let players = isNewPlayer || !targetPlayer ? [...details.players, player] : details.players.map(p => (p.id === player.id ? player : p))
    if (player.mainContact) players = players.map(p => (p.id === player.id ? p : { ...p, mainContact: false }))
    saveTeamEntry({ players })
    setTeamDraft(teamDirty ? { ...teamDraft, players } : null)
    goTeam()
    return true
  }
  const removePlayer = () => {
    saveTeamEntry({ players: details.players.filter(p => p.id !== playerId) })
    setTeamDraft(teamDirty ? { ...teamDraft, players: teamDraft.players.filter(p => p.id !== playerId) } : null)
    goTeam()
  }
  const eventSiteUrl = `https://events.golfstatus.dev/${(open?.name ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
  if (open) {
    if (screen === 'team' && sub === 'edit-team') {
      panelTitle = 'Team Details'
      panelBack = () => navigate(`${teamBase}`)
      panelBody = (
        <EditTeamFields
          draft={draft}
          canAddPlayer={draft.players.length < details.playersPerTeam}
          onChange={patch => setTeamDraft({ ...draft, ...patch })}
          onAddPlayer={() => navigate(`${teamBase}/edit-player-new`)}
          onEditPlayer={player => {
            setPlayerDraft(null)
            navigate(`${teamBase}/edit-player-${player.id}`)
          }}
        />
      )
      panelActions = [
        { name: 'Save', type: 'black', action: saveTeam },
        { name: 'Cancel', type: 'light-grey', action: guard(cancelTeam) },
      ]
    } else if (screen === 'team' && sub === 'team-forms') {
      panelTitle = 'Form Responses'
      panelBack = () => navigate(`${teamBase}`)
      panelBody = (
        <ProfileFormResponses
          order={responsesOrder}
          packageName={RESPONSES_TEAM.packageName}
          entityName={details.team.name}
          onSaveAnswer={saveResponseAnswer} readOnly={locked} pendingRef={responsesEdit}
        />
      )
    } else if (screen === 'team' && sub?.startsWith('player-forms-')) {
      panelTitle = 'Form Responses'
      panelBack = () => navigate(`${teamBase}`)
      const formsPlayerId = sub.slice('player-forms-'.length)
      const formsPlayerIndex = Math.max(0, details.players.findIndex(p => p.id === formsPlayerId))
      panelBody = (
        <ProfileFormResponses
          order={responsesOrder}
          playerName={RESPONSES_TEAM.players[formsPlayerIndex % RESPONSES_TEAM.players.length].name}
          entityName={details.players[formsPlayerIndex]?.name}
          onSaveAnswer={saveResponseAnswer} readOnly={locked} pendingRef={responsesEdit}
        />
      )
    } else if (screen === 'team' && sub?.startsWith('remove-player-')) {
      panelTitle = 'Remove Player'
      panelBack = () => navigate(`${teamBase}/edit-player-${playerId}`)
      panelBody = <RemovePlayerConfirm player={targetPlayer} />
      panelActions = [
        { name: 'Remove', type: 'red', action: removePlayer },
        { name: 'Cancel', type: 'light-grey', action: () => navigate(`${teamBase}/edit-player-${playerId}`) },
      ]
    } else if (screen === 'team' && sub?.startsWith('edit-player-') && !(isNewPlayer && teamFull)) {
      panelTitle = 'Player Details'
      panelBack = goTeam
      panelBody = <EditPlayerForm draft={pDraft} isNew={isNewPlayer} onChange={patch => setPlayerDraft({ ...pDraft, ...patch })} />
      panelActions = [
        { name: 'Save', type: 'black', action: savePlayer },
        { name: 'Cancel', type: 'light-grey', action: guard(goTeam) },
        ...(isNewPlayer ? [] : [{ name: 'Remove Player', type: 'transparent red', action: () => navigate(`${teamBase}/remove-player-${playerId}`) }]),
      ]
    } else if (screen === 'sponsor' && sub === 'edit-sponsor') {
      panelTitle = 'Sponsor Details'
      panelBack = goSponsor
      panelBody = <EditSponsorForm draft={sDraft} onChange={patch => setSponsorDraft({ ...sDraft, ...patch })} />
      panelActions = [
        { name: 'Save', type: 'black', action: saveSponsor },
        { name: 'Cancel', type: 'light-grey', action: guard(goSponsor) },
      ]
    } else if (screen === 'sponsor' && sub === 'sponsor-forms') {
      panelTitle = 'Form Responses'
      panelBack = goSponsor
      panelBody = (
        <ProfileFormResponses
          order={responseOrders.find(o => o.id === sponsorEntry.responsesOrderId)}
          packageName={sponsorEntry.responsesPackageName}
          category="sponsor"
          entityName={sponsorEntry.name}
          onSaveAnswer={saveResponseAnswer} readOnly={locked} pendingRef={responsesEdit}
        />
      )
    } else if (screen === 'sponsor') {
      panelTitle = 'Sponsor Overview'
      panelBack = () => navigate(`${base}/details-v2`)
      panelBody = <SponsorOverview details={details} formResponses={sponsorResponses} readOnly={locked} onEditSponsor={() => {
          setSponsorDraft(null)
          navigate(`${sponsorBase}/edit-sponsor`)
        }} onSponsorForms={() => navigate(`${sponsorBase}/sponsor-forms`)} />
    } else if (screen === 'order' && orderMode === 'edit') {
      panelTitle = 'Edit Order'
      panelBack = goOrder
      panelBody = <EditOrderForm draft={oDraft} onChange={patch => setOrderDraft({ ...oDraft, ...patch })} />
      panelActions = [
        { name: 'Save', type: 'black', action: saveOrder },
        { name: 'Cancel', type: 'light-grey', action: guard(goOrder) },
      ]
    } else if (screen === 'order' && orderMode === 'responses') {
      panelTitle = locked ? 'Form Responses' : 'Edit Form Responses'
      panelBack = goOrder
      panelBody = <ProfileFormResponses all order={fullOrder} onSaveAnswer={saveResponseAnswer} readOnly={locked} pendingRef={responsesEdit} />
    } else if (screen === 'order') {
      panelTitle = 'Order Details'
      panelBack = () => navigate(`${base}/details-v2`)
      panelBody = (
        <TournamentOrderDetails
          order={fullOrder}
          readOnly={locked}
          onEdit={() => {
            setOrderDraft(null)
            navigate(`${base}/order/${orderId}~edit`)
          }}
          onEditResponses={() => navigate(`${base}/order/${orderId}~responses`)}
        />
      )
    } else if (screen === 'team' && sub?.startsWith('scorecard-')) {
      const round = teamRounds.find(r => r.id === sub.slice(10))
      panelTitle = 'Scorecard Details'
      panelBack = () => navigate(teamBase)
      panelBody = round && (
        <RoundScorecard round={round} team={details.team} players={details.players} draft={scoresOf(round)} />
      )
    } else if (screen === 'team') {
      panelTitle = 'Team Overview'
      panelBack = () => navigate(`${base}/details-v2`)
      panelBody = (
        <TournamentTeamOverview
          details={details}
          formResponses={teamResponses}
          readOnly={locked}
          eventSiteUrl={eventSiteUrl}
          onOpenScorecard={round => navigate(`${teamBase}/scorecard-${round.id}`)}
          onEditTeam={() => {
            setTeamDraft(null)
            navigate(`${teamBase}/edit-team`)
          }}
          onTeamForms={() => navigate(`${teamBase}/team-forms`)}
          onPlayerForms={player => navigate(`${teamBase}/player-forms-${player.id}`)}
          onEditPlayer={player => {
            setPlayerDraft(null)
            navigate(`${teamBase}/edit-player-${player.id}`)
          }}
          onAddPlayer={() => {
            setPlayerDraft(null)
            navigate(`${teamBase}/edit-player-new`)
          }}
        />
      )
    } else {
      panelBody = <Details tournament={open} details={allDetails} onManage={() => navigate(`/tournaments/${open.id}`)} onOpenTeam={team => navigate(`/profile/tournaments/${open.id}/team~${team.id}`)} onOpenSponsor={sponsor => navigate(`/profile/tournaments/${open.id}/sponsor~${sponsor.id}`)} onOpenOrder={order => navigate(`${base}/order/${order.id}`)} />
    }
  }
  const query = search.trim().toLowerCase()
  // Furthest in the future first, furthest in the past last.
  const visible = PROFILE_TOURNAMENTS.filter(t => !query || `${t.name} ${t.organization} ${t.course}`.toLowerCase().includes(query))
    .sort((a, b) => b.startISO.localeCompare(a.startISO))

  return (
    <ProfileShell activeId="tournaments">
      <FullListPage
        header="My Tournaments"
        searchPlaceholder="Search by Tournament Name"
        search={search}
        onSearchChange={setSearch}
        isEmpty={visible.length === 0}
        emptyMessage="No tournaments match your search."
      >
        {visible.map(t => (
          <FullListRow
            key={t.id}
            onClick={() => navigate(isManagingOnly(t) ? `/tournaments/${t.id}` : `/profile/tournaments/${t.id}/details-v2`)}
            image={<img src={t.image} alt="" />}
            info={
              <>
                <FullListRowText title={t.name} lines={[t.organization]} />
                <FullListRowText lines={[t.dates, t.course]} />
              </>
            }
            action={
              <span className="pt-roles">
                {t.roles.includes('playing') && <FontAwesomeIcon icon={faCircleUser} title="Playing" aria-label="Playing" role="img" />}
                {t.roles.includes('managing') && <FontAwesomeIcon icon={faCog} title="Managing" aria-label="Managing" role="img" />}
                {isManagingOnly(t) && <FontAwesomeIcon icon={faExternalLinkSquareAlt} title="Opens the tournament overview" aria-label="Opens the tournament overview" role="img" />}
              </span>
            }
          />
        ))}
      </FullListPage>
      <AppSidePanel
        isOpen={!!tournamentId && !!open}
        onClose={guard(closePanel, true)}
        onBack={guard(panelBack, panelBack === closePanel)}
        banner={
          leaving ? (
            <UnsavedAnswerBanner onSave={saveAndLeave} onDiscard={discardAndLeave} />
          ) : locked ? (
            <div className="pt-locked">
              <FontAwesomeIcon icon={faLock} />
              <span>This tournament has ended. Details are view only.</span>
            </div>
          ) : null
        }
        title={panelTitle} actions={panelActions} actionsKey={`${screen}/${sub}`} bodyRef={panelBodyRef}>
        {panelBody}
      </AppSidePanel>
    </ProfileShell>
  )
}
