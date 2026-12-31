import { orders as mockOrders } from './mockOrders.js'
import { sponsorImages } from './sponsorImages.js'

// The profile's orders, with a spread of payment methods for the Order Details
// variations: card / bank account (paid), invoice (paid or unpaid, with a
// payment page link), and pay at course (always unpaid).
const ORDER_PAYMENT_OVERRIDES = {
  'ord-1002': { paymentType: 'Invoice', status: 'paid' },
  'ord-1003': { paymentType: 'Bank Account', status: 'paid' },
  'ord-1005': { paymentType: 'Invoice', status: 'pending', invoiceUrl: 'https://events.golfstatus.dev/pay/invoice/ord-1005' },
  'ord-1006': { paymentType: 'Pay at Course', status: 'pending' },
}
const orderById = id => {
  const order = mockOrders.find(o => o.id === id)
  return order && { ...order, ...ORDER_PAYMENT_OVERRIDES[id] }
}

// Mock registration details for the signed-in person in a tournament —
// their team, sponsor, players, rounds and orders — for the profile's
// tournament details screens (pages/profile/TournamentDetailsV2.jsx).
export const PROFILE_TOURNAMENT_DETAILS = {
  // The most players a team can have in this tournament.
  playersPerTeam: 4,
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
    // Which order's Sponsor Details answers the sponsor's Form Responses show.
    responsesOrderId: 'ord-1003',
    responsesPackageName: 'Basic Hole Sponsor',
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
    // Holes this sponsor has, per round — one entry per course in the round.
    holes: [
      { round: 'Round 1', dates: 'Mon XX, 20XX - Mon XX, 20XX', courses: [{ name: 'Course Name', numbers: [7] }, { name: 'Course Name', numbers: [3] }] },
      { round: 'Round 2', dates: 'Mon XX, 20XX - Mon XX, 20XX', courses: [{ name: 'Course Name', numbers: [2, 5] }] },
    ],
  },
  players: [
    {
      id: 'p1',
      mainContact: true,
      avatar: 'photo',
      appDownloaded: false,
      name: 'First Last',
      handicap: '+1.3/1 ADJ - GHIN',
      email: 'ipsum@loremipsum.com',
      phone: '(000) 000-0000',
      notes: 'Player Notes',
      note: "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 150.",
    },
    { id: 'p2', avatar: 'cyan', appDownloaded: true, name: 'First Last', handicap: '+1.3/1 ADJ - GHIN', email: 'ipsum@loremipsum.com', phone: '(000) 000-0000', notes: 'Player Notes' },
    { id: 'p3', appDownloaded: false, avatar: 'placeholder', name: 'First Last', handicap: '+1.3/1 ADJ - GHIN', email: 'ipsum@loremipsum.com', phone: '(000) 000-0000', notes: 'Player Notes' },
  ],
  rounds: [
    { id: 'r1', name: 'Round 1', status: 'Starting on Hole 1 A', date: 'Mon X, 20XX at 12:00 AM', scoring: 'team', hole: '18B', teeOff: '12:00 AM', teeCourse: 'Course Name', pairedWith: 'First Last, First Last & First Last', format: '4 Person Scramble', courses: ['Course Name (9 Holes)', 'Course Name (9 Holes)'] },
    { id: 'r2', name: 'Round 2', scoring: 'players', status: 'Starting on Hole 5A', date: 'Tue X, 20XX at 12:00 AM', hole: '5A', teeOff: '12:00 AM', teeCourse: 'Course Name', pairedWith: 'First Last, First Last & First Last', format: '4 Person Best Ball', scoring: 'players', courses: ['Course Name (9 Holes)', 'Course Name (9 Holes)'] },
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
  orders: ['ord-1003'].map(orderById),
}

// ── Per-tournament overrides ────────────────────────────────────────────────
// Anything not listed here falls back to PROFILE_TOURNAMENT_DETAILS above (one
// team, one sponsor, two orders). A tournament can have several teams,
// sponsors and orders: each team is { id, team, contact, players } and each
// sponsor is { id, ...sponsor fields }.

// people: [name, avatar, appDownloaded, checkedIn?, pro?] — checkedIn falls back to
// the team-level value so a team can be partially checked in.
const makePlayers = (prefix, people, teamCheckedIn) =>
  people.map(([name, avatar, appDownloaded, checkedIn = teamCheckedIn, pro = false], i) => ({
    id: `${prefix}${i + 1}`,
    // The first person listed is the team's main contact.
    mainContact: i === 0,
    avatar,
    appDownloaded,
    checkedIn,
    pro,
    name,
    handicap: '+1.3/1 ADJ - GHIN',
    email: `${name.split(' ')[0].toLowerCase()}@email.com`,
    phone: '(555) 010-0000',
    notes: '',
  }))

const makeTeam = (id, name, code, adjustment, people, checkedIn, responsesTeamName) => {
  const players = makePlayers(`${id}-p`, people, checkedIn)
  const first = players[0] ?? { name: '', email: '', phone: '' }
  return {
    id,
    responsesTeamName,
    // A team with no players yet is never checked in.
    team: { name, adjustment, code, contactNames: players.map(p => p.name).join(', '), checkedIn: players.length > 0 && players.every(p => p.checkedIn) },
    contact: { fullName: first.name, email: first.email, phone: first.phone, textUpdates: false },
    players,
  }
}

// The default sponsor takes the first image-set sponsor's name, website, images and contact.
PROFILE_TOURNAMENT_DETAILS.sponsor = { ...PROFILE_TOURNAMENT_DETAILS.sponsor, ...sponsorImages(0) }
const baseSponsor = PROFILE_TOURNAMENT_DETAILS.sponsor

// ── Players-per-team tournaments ('ppt-1' … 'ppt-6') ────────────────────────
// One team of N players each, so every roster size can be checked. Round
// formats follow the size ("3 Person Scramble").
const ROSTER = [
  ['Avery Chen', 'photo', true], ['Blake Rivera', 'cyan', true], ['Cameron Ortiz', 'placeholder', false],
  ['Drew Nakamura', 'photo', false], ['Elliot Grant', 'cyan', true], ['Finley Brooks', 'placeholder', false],
]
const roundsFor = n => PROFILE_TOURNAMENT_DETAILS.rounds.map(r => ({ ...r, format: `${n} Person ${r.scoring === 'team' ? 'Scramble' : 'Best Ball'}` }))
const playersPerTeam = n => ({
  playersPerTeam: n,
  teams: [
    makeTeam(`ppt${n}-a`, n === 1 ? 'Avery Chen' : `Team of ${n}`, `PPT${n}TEAM1`, '+1.3/1 ADJ', ROSTER.slice(0, n), n % 2 === 1, `Team of ${n}`),
  ],
  rounds: roundsFor(n),
})

// Each state a person can land on with nothing to show.
const EMPTY_ROUNDS = []

// Orders in trouble: void, refunded, an unpaid invoice and pay-at-course.
const problemOrders = [
  { ...orderById('ord-1001'), status: 'void' },
  orderById('ord-1004') && { ...orderById('ord-1004'), status: 'refunded' },
  orderById('ord-1005'),
  orderById('ord-1006'),
].filter(Boolean)

export const PROFILE_TOURNAMENT_DETAILS_BY_ID = {
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(n => [`ppt-${n}`, playersPerTeam(n)])),
  // What a person has: some mix of team / sponsor / order. Sections they
  // don't have are left out entirely.
  'team-order': {
    teams: [makeTeam('team-to', 'Four Aces', 'TEAMORD1', '+1.3/1 ADJ', ROSTER.slice(0, 4), true, 'Four Aces')],
    sponsors: [],
    orders: [orderById('ord-1001')],
  },
  'team-sponsor': {
    teams: [makeTeam('team-ts', 'Hole Hunters', 'TEAMSPN1', '+1.1/1 ADJ', ROSTER.slice(0, 4), true, 'Hole Hunters')],
    sponsors: [{ ...baseSponsor, id: 'sponsor-ts', responsesOrderId: 'ord-1002', type: 'Title Sponsor', ...sponsorImages(1) }],
    orders: [],
  },
  'sponsor-order': {
    teams: [],
    sponsors: [{ ...baseSponsor, id: 'sponsor-so', responsesOrderId: 'ord-1002', type: 'Hole Sponsor', ...sponsorImages(2) }],
    orders: [orderById('ord-1002')],
  },
  // Just purchases — mulligans — one per payment type and status, so every
  // order variation can be opened: card, bank account and check (paid),
  // invoice (paid / unpaid with a payment link), pay at course (unpaid), and
  // a refunded and a void card order.
  'order-only': {
    teams: [],
    sponsors: [],
    orders: [
      ['Credit Card', 'paid'],
      ['Bank Account', 'paid'],
      ['Check', 'paid'],
      ['Invoice', 'paid'],
      ['Invoice', 'pending'],
      ['Pay at Course', 'pending'],
      ['Pay at Course', 'paid'],
      ['Credit Card', 'refunded'],
      ['Credit Card', 'void'],
    ].map(([paymentType, status], i) => {
      const quantity = i + 1
      // Mix of orders: both, fee only, donation only and neither.
      const fee = i % 2 === 0 ? 5 : 0
      const donation = i % 4 < 2 ? 20 : 0
      const amount = quantity * 10 + fee + donation
      return {
        ...orderById('ord-1001'),
        id: `mull-${i + 1}`,
        paymentType,
        status,
        invoiceUrl: paymentType === 'Invoice' && status === 'pending' ? 'https://events.golfstatus.dev/pay/invoice/mull-5' : undefined,
        date: `2026-08-${String(12 - i).padStart(2, '0')}`,
        dateTime: `${(8 + i) % 12 + 1}:15 ${8 + i < 11 ? 'AM' : 'PM'} on Aug ${12 - i}, 2026`,
        packages: ['Mulligans'],
        lineItems: [{ name: 'Mulligans', unitPrice: 10, quantity }],
        fee,
        donation,
        amount,
        formResponses: [],
      }
    }),
  },
  'team-only': {
    teams: [makeTeam('team-tonly', 'Birdie Brigade', 'TEAMONLY', '+0.9/1 ADJ', ROSTER.slice(0, 4), false, 'Birdie Brigade')],
    sponsors: [],
    orders: [],
  },
  'sponsor-only': {
    teams: [],
    sponsors: [{ ...baseSponsor, id: 'sponsor-sonly', responsesOrderId: 'ord-1003', type: 'Cart Sponsor', ...sponsorImages(3),
      // One round each with several holes, a single hole and none.
      holes: [
        { round: 'Round 1', dates: 'Aug 3, 2027', courses: [{ name: 'Course Name', numbers: [2, 5] }] },
        { round: 'Round 2', dates: 'Aug 4, 2027', courses: [{ name: 'Course Name', numbers: [7] }] },
        { round: 'Round 3', dates: 'Aug 5, 2027', courses: [{ name: 'Course Name', numbers: [] }] },
      ],
    }],
    orders: [],
  },
  // Every empty state: a team with no players, no hole assignments, no
  // sponsorships and no orders.
  'empty-states': {
    teams: [{ ...makeTeam('team-empty', 'Empty Team', 'EMPTY001', '+0.0/1 ADJ', [], false, 'Empty Team'), roundIds: [] }],
    rounds: EMPTY_ROUNDS,
    sponsors: [],
    orders: [],
  },
  // Every error / warning state: a team that isn't checked in (nobody has the
  // app, no player flagged as contact), no hole yet for one team, and orders
  // that are void, refunded or still unpaid.
  'error-states': {
    teams: [
      {
        ...makeTeam('team-err', 'Unpaid Foursome', 'ERR00001', '+1.3/1 ADJ', [['Riley Stone', 'placeholder', false], ['Jamie Cruz', 'placeholder', false]], false, 'Unpaid Foursome'),
        roundIds: ['r1'],
      },
    ].map(t => ({ ...t, players: t.players.map(p => ({ ...p, mainContact: false })) })),
    sponsors: [{ ...baseSponsor, id: 'sponsor-err', responsesOrderId: 'ord-1005', name: 'Unpaid Sponsor Co', contactName: '', contactEmail: '', contactPhone: '', holes: [] }],
    orders: problemOrders,
  },
  // Long names and many players: how tiles hold up when text doesn't fit.
  'long-names': {
    teams: [
      makeTeam('team-long', 'The Extraordinarily Long Team Name of the Greater Metropolitan Golfers Association', 'LONGNAME', '+10.3/1 ADJ', [
        ['Bartholomew Featherstonehaugh-Montgomery', 'photo', true, true, true],
        ['Anastasia Konstantinopoulos-Vandenberg', 'cyan', true, true],
        ['Maximilian von Schwarzenberg-Hohenlohe', 'placeholder', false, false],
      ], false, 'Long Names'),
    ],
    orders: ['ord-1003'].map(orderById),
  },
  // Spring Scramble: one team, one sponsor, one order.
  // Single round: the team's round details show inline on the Team Overview.
  t2: {
    rounds: [PROFILE_TOURNAMENT_DETAILS.rounds[0]],
    orders: ['ord-1003'].map(orderById),
  },
  // Pro-Am Championship: the only event with a Pro — one per team, here the
  // second player on the team.
  // Also a wave event: three rounds, but each team plays only one — so the
  // team's round shows inline, like a single-round event.
  'pro-am': {
    isWave: true,
    rounds: [
      { ...PROFILE_TOURNAMENT_DETAILS.rounds[0], id: 'w1', name: 'Morning Wave', hole: '4A', teeOff: '8:00 AM' },
      { ...PROFILE_TOURNAMENT_DETAILS.rounds[0], id: 'w2', name: 'Midday Wave', hole: '10B', teeOff: '12:30 PM' },
      { ...PROFILE_TOURNAMENT_DETAILS.rounds[0], id: 'w3', name: 'Afternoon Wave', hole: '1A', teeOff: '4:00 PM' },
    ],
    teams: [
      makeTeam('team-pa', 'Pine Valley Pros', 'PROAM001', '+0.5/1 ADJ', [['Alex Morgan', 'cyan', true], ['Jordan Reyes', 'photo', true, true, true], ['Sam Whitfield', 'placeholder', false], ['Casey Doyle', 'placeholder', false]], false, 'Nguyen Family Four'),
    ].map(t => ({ ...t, roundIds: ['w2'] })),
    orders: ['ord-1003'].map(orderById),
  },
  // A finished event: everyone checked in, one team, sponsor and paid order.
  'winter-classic': {
    rounds: [{ ...PROFILE_TOURNAMENT_DETAILS.rounds[1], id: 'wc1', name: 'Final Round', date: 'Sat, Dec 5, 2026 at 9:00 AM', hole: '7A', teeOff: '9:00 AM' }],
    teams: [makeTeam('team-wc', 'Frost Birdies', 'WINTER26', '+0.7/1 ADJ', ROSTER.slice(0, 4), true, 'Nguyen Family Four')],
    sponsors: [{ ...baseSponsor, id: 'sponsor-wc', responsesOrderId: 'ord-1003', type: 'Hole Sponsor', ...sponsorImages(1) }],
    orders: ['ord-1003'].map(orderById),
  },
  // Member-Guest Invitational: several teams, sponsors and orders.
  t4: {
    teams: [
      makeTeam('team-a', 'Nguyen Family Four', 'NG4FAM01', '+1.3/1 ADJ', [['Emily Nguyen', 'photo', true], ['Paul Nguyen', 'cyan', false], ['Grace Nguyen', 'placeholder', false]], true, 'Nguyen Family Four'),
      makeTeam('team-b', 'Park Family Foursome', 'PRK4SOME', '+0.8/1 ADJ', [['Linda Park', 'cyan', true, true], ['Sam Park', 'placeholder', true]], false, 'Park Family Foursome'),
      makeTeam('team-c', 'Fairway Fanatics', 'FWYFAN22', '+2.1/1 ADJ', [['Dana Brooks', 'photo', false], ['Chris Lee', 'cyan', false], ['Maya Patel', 'placeholder', true], ['Tom Reyes', 'photo', false]], true, 'Fairway Fanatics'),
    ].map((t, i) => ({ ...t, roundIds: [['r1', 'r2'], ['r1'], []][i] })),
    sponsors: [
      { ...baseSponsor, id: 'sponsor-a', responsesOrderId: 'ord-1003', responsesPackageName: 'Basic Hole Sponsor', type: 'Hole Sponsor', ...sponsorImages(2) },
      { ...baseSponsor, id: 'sponsor-b', responsesOrderId: 'ord-1005', responsesPackageName: 'Premium Hole Sponsor (Includes a Team)', type: 'Title Sponsor', ...sponsorImages(1) },
      { ...baseSponsor, id: 'sponsor-c', responsesOrderId: 'ord-1006', responsesPackageName: 'Basic Hole Sponsor', type: 'Cart Sponsor', ...sponsorImages(3) },
    ],
    orders: ['ord-1003', 'ord-1005', 'ord-1006'].map(orderById).map((order, i) =>
      // The first order also includes a $100 donation.
      i === 0 ? { ...order, donation: 100, amount: order.amount + 100 } : order
    ),
  },
}
