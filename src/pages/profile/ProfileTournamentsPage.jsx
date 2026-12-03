import { useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppSidePanel from '../../components/AppSidePanel.jsx'
import FullListPage, { FullListRow, FullListRowText } from '../../components/full-list/FullListPage.jsx'
import { TOURNAMENTS } from '../../data/mockTournaments'
import eventHero from '../../assets/event-hero.png'
import defaultImage from '../../assets/default-tournament-image.jpg'
import ProfileShell from './ProfileShell.jsx'
import TournamentDetailsV1 from './TournamentDetailsV1.jsx'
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
// Tournament detail concepts, keyed by the last URL segment
// (/profile/tournaments/:tournamentId/details-v1). Tapping a row opens that
// tournament's `details` version (set below) — any tournament can still be
// opened in any version by changing the URL. Add the next concept here as
// details-v3.
const DETAILS = { 'details-v1': TournamentDetailsV1, 'details-v2': TournamentDetailsV2 }
const FALLBACK_DETAILS = 'details-v1'

// The panel is one AppSidePanel that swaps screens by URL, never stacking:
//   .../:tournamentId/details-v1 | details-v2   tournament summary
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
const RESPONSES_TEAM = registeredTeams[0]

// The two tournaments this profile plays in, each with its own image.
// Swap the images here when the real ones arrive.
const PROFILE_TOURNAMENTS = [
  { ...TOURNAMENTS[0], image: eventHero, details: 'details-v1' },
  { ...TOURNAMENTS[1], image: defaultImage, details: 'details-v2' },
]

export default function ProfileTournamentsPage() {
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  // The open tournament lives in the URL (/profile/tournaments/:tournamentId),
  // so the list stays mounted behind the panel. The last one is kept so the
  // panel's content doesn't blank out while it slides closed.
  const { tournamentId, screen: urlScreen, sub: urlSub } = useParams()
  const lastOpen = useRef(null)
  const lastRoute = useRef({})
  if (tournamentId) {
    lastOpen.current = PROFILE_TOURNAMENTS.find(t => t.id === tournamentId) ?? null
    lastRoute.current = { screen: urlScreen, sub: urlSub }
  }
  const open = lastOpen.current
  const { screen, sub } = lastRoute.current
  const details = useTournamentDetails(open?.id)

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
  const responsesOrder = responseOrders.find(o => o.id === RESPONSES_TEAM.orderId)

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
    navigate(`${base}/sponsor`)
  }
  const saveSponsor = () => {
    if (!sDraft.name.trim() || !sDraft.contactName.trim() || !sDraft.contactEmail.trim()) return
    const { image, appImage, ...fields } = sDraft
    saveDetails(open.id, {
      sponsor: { ...details.sponsor, ...fields },
    })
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
  const Details = DETAILS[screen] ?? DETAILS[open?.details] ?? DETAILS[FALLBACK_DETAILS]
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
    saveDetails(open.id, {
      team: { ...details.team, name: draft.name },
      contact: { fullName: draft.fullName, email: draft.email, phone: draft.phone, textUpdates: draft.textUpdates },
      players: draft.players,
    })
    setTeamDraft(null)
    navigate(`${base}/team`)
  }
  const cancelTeam = () => {
    setTeamDraft(null)
    navigate(`${base}/team`)
  }
  const goTeam = () => {
    setPlayerDraft(null)
    navigate(`${base}/team`)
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
    saveDetails(open.id, { players })
    setTeamDraft(null)
    goTeam()
  }
  const removePlayer = () => {
    saveDetails(open.id, { players: details.players.filter(p => p.id !== playerId) })
    setTeamDraft(null)
    goTeam()
  }
  if (open) {
    if (screen === 'team' && sub === 'edit-team') {
      panelTitle = 'Team Details'
      panelBack = () => navigate(`${base}/team`)
      panelBody = (
        <EditTeamFields
          draft={draft}
          onChange={patch => setTeamDraft({ ...draft, ...patch })}
          onAddPlayer={() => navigate(`${base}/team/edit-player-new`)}
          onEditPlayer={player => {
            setPlayerDraft(null)
            navigate(`${base}/team/edit-player-${player.id}`)
          }}
        />
      )
      panelActions = [
        { name: 'Save', type: 'black', action: saveTeam },
        { name: 'Cancel', type: 'light-grey', action: cancelTeam },
      ]
    } else if (screen === 'team' && sub === 'team-forms') {
      panelTitle = 'Form Responses'
      panelBack = () => navigate(`${base}/team`)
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
      panelBack = () => navigate(`${base}/team`)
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
      panelBack = () => navigate(`${base}/team/edit-player-${playerId}`)
      panelBody = <RemovePlayerConfirm player={targetPlayer} />
      panelActions = [
        { name: 'Remove', type: 'red', action: removePlayer },
        { name: 'Cancel', type: 'light-grey', action: () => navigate(`${base}/team/edit-player-${playerId}`) },
      ]
    } else if (screen === 'team' && sub?.startsWith('edit-player-')) {
      panelTitle = 'Player Details'
      panelBack = goTeam
      panelBody = <EditPlayerForm draft={pDraft} isNew={isNewPlayer} onChange={patch => setPlayerDraft({ ...pDraft, ...patch })} />
      panelActions = [
        { name: 'Save', type: 'black', action: savePlayer },
        { name: 'Cancel', type: 'light-grey', action: goTeam },
        ...(isNewPlayer ? [] : [{ name: 'Remove Player', type: 'transparent red', action: () => navigate(`${base}/team/remove-player-${playerId}`) }]),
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
      panelBack = () => navigate(`${base}/${open.details}`)
      panelBody = <SponsorOverview details={details} onEditSponsor={() => {
          setSponsorDraft(null)
          navigate(`${base}/sponsor/edit-sponsor`)
        }} />
    } else if (screen === 'team') {
      panelTitle = 'Team Overview'
      panelBack = () => navigate(`${base}/${open.details}`)
      panelBody = (
        <TournamentTeamOverview
          details={details}
          onEditTeam={() => {
            setTeamDraft(null)
            navigate(`${base}/team/edit-team`)
          }}
          onTeamForms={() => navigate(`${base}/team/team-forms`)}
          onPlayerForms={player => navigate(`${base}/team/player-forms-${player.id}`)}
          onEditPlayer={player => {
            setPlayerDraft(null)
            navigate(`${base}/team/edit-player-${player.id}`)
          }}
          onAddPlayer={() => {
            setPlayerDraft(null)
            navigate(`${base}/team/edit-player-new`)
          }}
        />
      )
    } else {
      panelBody = <Details tournament={open} details={details} onOpenTeam={() => navigate(`${base}/team`)} onOpenSponsor={() => navigate(`${base}/sponsor`)} />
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
            onClick={() => navigate(`/profile/tournaments/${t.id}/${t.details}`)}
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
      <AppSidePanel isOpen={!!tournamentId && !!open} onClose={closePanel} onBack={panelBack} title={panelTitle} actions={panelActions} actionsKey={`${screen}/${sub}`}>
        {panelBody}
      </AppSidePanel>
    </ProfileShell>
  )
}
