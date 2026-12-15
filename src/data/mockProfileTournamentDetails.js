import { orders as mockOrders } from './mockOrders.js'

// Mock registration details for the signed-in person in a tournament —
// their team, sponsor, players, rounds and orders — for the profile's
// tournament details screens (pages/profile/TournamentDetailsV2.jsx).
export const PROFILE_TOURNAMENT_DETAILS = {
  team: {
    name: 'Team Name',
    adjustment: '+1.3/1 ADJ',
    code: 'XT9XFQQ4',
    contactNames: 'First Last, First Last, First Last, First Last',
    checkedIn: true,
  },
  // Who the team's contact is — edited in the Edit Team form.
  contact: { fullName: 'First Last', email: 'email@emailaddress.com', phone: '0000000000', textUpdates: false },
  sponsor: {
    name: 'Sponsor Name',
    type: 'Sponsor Type',
    tier: '[Tier Name]',
    website: 'www.sponsorname.com',
    contactName: 'First Last',
    contactEmail: 'email@emailaddress.com',
    contactPhone: '(000) 000-0000',
    description: '',
    // The long text on the sponsor overview — the In-App Sponsor Message.
    message:
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktopt. Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktopt.",
    // Holes this sponsor has, per round.
    holes: [
      { round: 'Round 1', dates: 'Mon XX, 20XX - Mon XX, 20XX', course: 'Course Name', numbers: [1, 3, 5, 7, 9, 11, 13, 15, 17] },
      { round: 'Round 2', dates: 'Mon XX, 20XX - Mon XX, 20XX', course: 'Course Name', numbers: [2, 4, 6, 8, 10, 12, 14, 16, 18] },
    ],
  },
  players: [
    {
      id: 'p1',
      avatar: 'photo',
      appDownloaded: false,
      name: 'First Last',
      handicap: '+1.3/1 ADJ - GHIN',
      email: 'ipsum@loremipsum.com',
      phone: '(000) 000-0000',
      notes: 'Player Notes',
      pro: true,
      note: "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 150.",
    },
    { id: 'p2', avatar: 'cyan', appDownloaded: true, name: 'First Last', handicap: '+1.3/1 ADJ - GHIN', email: 'ipsum@loremipsum.com', phone: '(000) 000-0000', notes: 'Player Notes', pro: true },
    { id: 'p3', appDownloaded: false, avatar: 'placeholder', name: 'First Last', handicap: '+1.3/1 ADJ - GHIN', email: 'ipsum@loremipsum.com', phone: '(000) 000-0000', notes: 'Player Notes', pro: true },
  ],
  rounds: [
    { id: 'r1', name: 'Round 1', status: 'Starting on Hole 1 A', format: '4 Person Scramble', courses: ['Course Name (9 Holes)', 'Course Name (9 Holes)'] },
    { id: 'r2', name: 'Round 2', status: 'Not Assigned', format: '4 Person Best Ball', courses: ['Course Name (9 Holes)', 'Course Name (9 Holes)'] },
  ],
  tees: [
    { round: 'Round 1', groups: [{ tee: '[Tee Name]', players: 'All Players' }] },
    {
      round: 'Round 2',
      groups: [
        { tee: '[Tee Name]', players: 'First Last, First Last & First Last' },
        { tee: '[Tee Name]', players: 'First Last' },
      ],
    },
  ],
  teamHandicaps: [
    { round: 'Round 1', value: '(+1.3/1 ADJ - GHIN)' },
    { round: 'Round 2', value: '(+1.3/1 ADJ - GHIN)' },
  ],
  // The same mock orders the Orders & Payouts page (/orders) uses, so an
  // order here opens with the same line items and form responses. A
  // tournament can have any number of them.
  orders: ['ord-1001', 'ord-1002'].map(id => mockOrders.find(o => o.id === id)),
}

// ── Per-tournament overrides ────────────────────────────────────────────────
// Anything not listed here falls back to PROFILE_TOURNAMENT_DETAILS above (one
// team, one sponsor, two orders). A tournament can have several teams,
// sponsors and orders: each team is { id, team, contact, players } and each
// sponsor is { id, ...sponsor fields }.
const orderById = id => mockOrders.find(o => o.id === id)

const makePlayers = (prefix, people) =>
  people.map(([name, avatar, appDownloaded], i) => ({
    id: `${prefix}${i + 1}`,
    avatar,
    appDownloaded,
    name,
    handicap: '+1.3/1 ADJ - GHIN',
    email: `${name.split(' ')[0].toLowerCase()}@email.com`,
    phone: '(555) 010-0000',
    notes: '',
  }))

const makeTeam = (id, name, code, adjustment, people, checkedIn, responsesTeamName) => {
  const players = makePlayers(`${id}-p`, people)
  return {
    id,
    responsesTeamName,
    team: { name, adjustment, code, contactNames: players.map(p => p.name).join(', '), checkedIn },
    contact: { fullName: players[0].name, email: players[0].email, phone: players[0].phone, textUpdates: false },
    players,
  }
}

const baseSponsor = PROFILE_TOURNAMENT_DETAILS.sponsor

export const PROFILE_TOURNAMENT_DETAILS_BY_ID = {
  // Spring Scramble: one team, one sponsor, one order.
  t2: {
    orders: [orderById('ord-1001')],
  },
  // Member-Guest Invitational: several teams, sponsors and orders.
  t4: {
    teams: [
      makeTeam('team-a', 'Nguyen Family Four', 'NG4FAM01', '+1.3/1 ADJ', [['Emily Nguyen', 'photo', true], ['Paul Nguyen', 'cyan', false], ['Grace Nguyen', 'placeholder', false]], true, 'Nguyen Family Four'),
      makeTeam('team-b', 'Park Family Foursome', 'PRK4SOME', '+0.8/1 ADJ', [['Linda Park', 'cyan', true], ['Sam Park', 'placeholder', true]], false, 'Park Family Foursome'),
      makeTeam('team-c', 'Fairway Fanatics', 'FWYFAN22', '+2.1/1 ADJ', [['Dana Brooks', 'photo', false], ['Chris Lee', 'cyan', false], ['Maya Patel', 'placeholder', true], ['Tom Reyes', 'photo', false]], true, 'Fairway Fanatics'),
    ],
    sponsors: [
      { ...baseSponsor, id: 'sponsor-a', name: 'Cedar Ridge Dental', type: 'Hole Sponsor', website: 'www.cedarridgedental.com', contactName: 'Anna Cole', contactEmail: 'anna@cedarridgedental.com' },
      { ...baseSponsor, id: 'sponsor-b', name: 'Summit Insurance Group', type: 'Title Sponsor', website: 'www.summitinsurance.com', contactName: 'Ray Summit', contactEmail: 'ray@summitinsurance.com' },
      { ...baseSponsor, id: 'sponsor-c', name: 'Lakeside Auto', type: 'Cart Sponsor', website: 'www.lakesideauto.com', contactName: 'Jo Lake', contactEmail: 'jo@lakesideauto.com' },
    ],
    orders: ['ord-1003', 'ord-1005', 'ord-1006'].map(orderById).map((order, i) =>
      // The first order also includes a $100 donation.
      i === 0 ? { ...order, donation: 100, amount: order.amount + 100 } : order
    ),
  },
}
