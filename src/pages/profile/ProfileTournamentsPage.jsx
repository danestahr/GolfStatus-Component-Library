import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppSidePanel from '../../components/AppSidePanel.jsx'
import FullListPage, { FullListRow, FullListRowText } from '../../components/full-list/FullListPage.jsx'
import { TOURNAMENTS } from '../../data/mockTournaments'
import { BANNER_PRESETS } from '../../data/bannerPresets'
import eventHero from '../../assets/event-hero.png'
import defaultImage from '../../assets/default-tournament-image.jpg'
import ProfileShell from './ProfileShell.jsx'
import TournamentOrderDetails from './TournamentOrderDetails.jsx'
import EditOrderForm from './EditOrderForm.jsx'
import TournamentDetailsV2 from './TournamentDetailsV2.jsx'
import TournamentTeamOverview from './TournamentTeamOverview.jsx'
import EditTeamFields from './EditTeamFields.jsx'
import EditPlayerForm from './EditPlayerForm.jsx'
import RemovePlayerConfirm from './RemovePlayerConfirm.jsx'
import ProfileFormResponses from './ProfileFormResponses.jsx'
import SponsorOverview from './SponsorOverview.jsx'
import EditSponsorForm from './EditSponsorForm.jsx'
import { orders as mockOrders } from '../../data/mockOrders.js'
import { registeredTeams } from '../../data/mockTeams.js'
import { saveDetails, useTournamentDetails } from '../../data/profileTournamentStore'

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
//   .../:tournamentId/team/edit-player-:id      edit player form (-new adds one)
//   .../:tournamentId/team/remove-player-:id    remove player confirmation
//   .../:tournamentId/team/team-forms           team forms
//   .../:tournamentId/team/player-forms-:id     player forms

// The team's form responses come from the same mock team/order the Players &
// Teams page (/teams) uses; profile players map onto its roster by position.
const DEFAULT_RESPONSES_TEAM = registeredTeams[0]

// The two tournaments this profile plays in, each with its own image.
// Swap the images here when the real ones arrive.
const PROFILE_TOURNAMENTS = [
  { ...TOURNAMENTS[0], image: eventHero, location: 'Pine Valley, NJ', banner: BANNER_PRESETS[0]?.src },
  { ...TOURNAMENTS[1], image: defaultImage, location: 'Austin, TX', banner: BANNER_PRESETS[1]?.src },
  // Several teams, sponsors and orders (see PROFILE_TOURNAMENT_DETAILS_BY_ID).
  { ...TOURNAMENTS[3], image: eventHero, location: 'Scottsdale, AZ', banner: BANNER_PRESETS[2]?.src },
]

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
  const { screen, sub, entityId } = lastRoute.current
  const allDetails = useTournamentDetails(open?.id)
  // A tournament can have several teams and sponsors; the team / sponsor
  // screens (.../team~:teamId, .../sponsor~:sponsorId) work on the one in the
  // URL. `details` is the tournament with that team's team / contact /
  // players and that sponsor lifted to the top level, which is where the
  // screens below read them.
  const teamEntry = allDetails.teams.find(t => t.id === entityId) ?? allDetails.teams[0]
  const sponsorEntry = allDetails.sponsors.find(sp => sp.id === entityId) ?? allDetails.sponsors[0]
  const details = { ...allDetails, team: teamEntry.team, contact: teamEntry.contact, players: teamEntry.players, sponsor: sponsorEntry }
  const teamBase = `/profile/tournaments/${open?.id}/team~${teamEntry.id}`
  const sponsorBase = `/profile/tournaments/${open?.id}/sponsor~${sponsorEntry.id}`
  // Writes back into the open team's / sponsor's own entry in the lists.
  const saveTeamEntry = patch =>
    saveDetails(open.id, { teams: allDetails.teams.map(t => (t.id === teamEntry.id ? { ...t, ...patch } : t)) })
  const saveSponsorEntry = fields =>
    saveDetails(open.id, { sponsors: allDetails.sponsors.map(sp => (sp.id === sponsorEntry.id ? { ...sp, ...fields } : sp)) })

  // Edit Team draft. Lives here, not in the form, so it survives hopping to
  // an edit-player screen and back; null means "not editing" (the form then
  // starts from what's saved). Cleared on Save / Cancel.
  const [teamDraft, setTeamDraft] = useState(null)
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
    if (!oDraft.firstName.trim() || !oDraft.lastName.trim() || !oDraft.email.trim() || !oDraft.phone.trim()) return
    const { firstName, lastName, ...fields } = oDraft
    saveDetails(open.id, {
      orders: details.orders.map(o => (o.id === orderId ? { ...o, ...fields, buyerName: `${firstName.trim()} ${lastName.trim()}` } : o)),
    })
    goOrder()
  }

  // Edit Sponsor draft — the same convention again. The images only live in
  // the draft (a File can't be saved to the store), so they don't survive
  // saving; everything else does.
  const [sponsorDraft, setSponsorDraft] = useState(null)
  const savedSponsorDraft = {
    name: details.sponsor.name,
    website: details.sponsor.website,
    message: details.sponsor.message ?? '',
    contactName: details.sponsor.contactName ?? 'First Last',
    contactEmail: details.sponsor.contactEmail ?? 'email@emailaddress.com',
    contactPhone: details.sponsor.contactPhone ?? '(000) 000-0000',
    textUpdates: !!details.sponsor.textUpdates,
    image: null,
    appImage: null,
  }
  const sDraft = sponsorDraft ?? savedSponsorDraft
  const goSponsor = () => {
    setSponsorDraft(null)
    navigate(`${sponsorBase}`)
  }
  const saveSponsor = () => {
    if (!sDraft.name.trim() || !sDraft.contactName.trim() || !sDraft.contactEmail.trim()) return
    const { image, appImage, ...fields } = sDraft
    saveSponsorEntry(fields)
    goSponsor()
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
    navigate('/profile/tournaments')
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
  }
  const cancelTeam = () => {
    setTeamDraft(null)
    navigate(`${teamBase}`)
  }
  const goTeam = () => {
    setPlayerDraft(null)
    navigate(`${teamBase}`)
  }
  const savePlayer = () => {
    const firstName = pDraft.firstName.trim()
    const lastName = pDraft.lastName.trim()
    if (!firstName || !lastName) return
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
    setTeamDraft(null)
    goTeam()
  }
  const removePlayer = () => {
    saveTeamEntry({ players: details.players.filter(p => p.id !== playerId) })
    setTeamDraft(null)
    goTeam()
  }
  if (open) {
    if (screen === 'team' && sub === 'edit-team') {
      panelTitle = 'Team Details'
      panelBack = () => navigate(`${teamBase}`)
      panelBody = (
        <EditTeamFields
          draft={draft}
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
        { name: 'Cancel', type: 'light-grey', action: cancelTeam },
      ]
    } else if (screen === 'team' && sub === 'team-forms') {
      panelTitle = 'Form Responses'
      panelBack = () => navigate(`${teamBase}`)
      panelBody = (
        <ProfileFormResponses
          order={responsesOrder}
          packageName={RESPONSES_TEAM.packageName}
          entityName={details.team.name}
          onSaveAnswer={saveResponseAnswer}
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
          onSaveAnswer={saveResponseAnswer}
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
    } else if (screen === 'team' && sub?.startsWith('edit-player-')) {
      panelTitle = 'Player Details'
      panelBack = goTeam
      panelBody = <EditPlayerForm draft={pDraft} isNew={isNewPlayer} onChange={patch => setPlayerDraft({ ...pDraft, ...patch })} />
      panelActions = [
        { name: 'Save', type: 'black', action: savePlayer },
        { name: 'Cancel', type: 'light-grey', action: goTeam },
        ...(isNewPlayer ? [] : [{ name: 'Remove Player', type: 'transparent red', action: () => navigate(`${teamBase}/remove-player-${playerId}`) }]),
      ]
    } else if (screen === 'sponsor' && sub === 'edit-sponsor') {
      panelTitle = 'Sponsor Details'
      panelBack = goSponsor
      panelBody = <EditSponsorForm draft={sDraft} onChange={patch => setSponsorDraft({ ...sDraft, ...patch })} />
      panelActions = [
        { name: 'Save', type: 'black', action: saveSponsor },
        { name: 'Cancel', type: 'light-grey', action: goSponsor },
      ]
    } else if (screen === 'sponsor') {
      panelTitle = 'Sponsor Overview'
      panelBack = () => navigate(`${base}/details-v2`)
      panelBody = <SponsorOverview details={details} onEditSponsor={() => {
          setSponsorDraft(null)
          navigate(`${sponsorBase}/edit-sponsor`)
        }} />
    } else if (screen === 'order' && orderMode === 'edit') {
      panelTitle = 'Edit Order'
      panelBack = goOrder
      panelBody = <EditOrderForm draft={oDraft} onChange={patch => setOrderDraft({ ...oDraft, ...patch })} />
      panelActions = [
        { name: 'Save', type: 'black', action: saveOrder },
        { name: 'Cancel', type: 'light-grey', action: goOrder },
      ]
    } else if (screen === 'order' && orderMode === 'responses') {
      panelTitle = 'Edit Form Responses'
      panelBack = goOrder
      panelBody = <ProfileFormResponses all order={fullOrder} onSaveAnswer={saveResponseAnswer} />
    } else if (screen === 'order') {
      panelTitle = 'Order Details'
      panelBack = () => navigate(`${base}/details-v2`)
      panelBody = (
        <TournamentOrderDetails
          order={fullOrder}
          onEdit={() => {
            setOrderDraft(null)
            navigate(`${base}/order/${orderId}~edit`)
          }}
          onEditResponses={() => navigate(`${base}/order/${orderId}~responses`)}
        />
      )
    } else if (screen === 'team') {
      panelTitle = 'Team Overview'
      panelBack = () => navigate(`${base}/details-v2`)
      panelBody = (
        <TournamentTeamOverview
          details={details}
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
      panelBody = <Details tournament={open} details={allDetails} onOpenTeam={team => navigate(`/profile/tournaments/${open.id}/team~${team.id}`)} onOpenSponsor={sponsor => navigate(`/profile/tournaments/${open.id}/sponsor~${sponsor.id}`)} onOpenOrder={order => navigate(`${base}/order/${order.id}`)} />
    }
  }
  const query = search.trim().toLowerCase()
  const visible = PROFILE_TOURNAMENTS.filter(t => !query || `${t.name} ${t.organization} ${t.course}`.toLowerCase().includes(query))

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
            onClick={() => navigate(`/profile/tournaments/${t.id}/details-v2`)}
            image={<img src={t.image} alt="" />}
            info={
              <>
                <FullListRowText title={t.name} lines={[t.organization]} />
                <FullListRowText lines={[t.dates, t.course]} />
              </>
            }
          />
        ))}
      </FullListPage>
      <AppSidePanel isOpen={!!tournamentId && !!open} onClose={closePanel} onBack={panelBack} title={panelTitle} actions={panelActions} actionsKey={`${screen}/${sub}`} bodyRef={panelBodyRef}>
        {panelBody}
      </AppSidePanel>
    </ProfileShell>
  )
}
