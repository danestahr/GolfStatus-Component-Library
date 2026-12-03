// Mock registration details for the signed-in person in a tournament —
// their team, sponsor, players, rounds and orders — for the profile's
// tournament details screens (pages/profile/TournamentDetailsV1.jsx).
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
      name: 'First Last',
      handicap: '+1.3/1 ADJ - GHIN',
      email: 'ipsum@loremipsum.com',
      phone: '(000) 000-0000',
      notes: 'Player Notes',
      pro: true,
      note: "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 150.",
    },
    { id: 'p2', avatar: 'cyan', name: 'First Last', handicap: '+1.3/1 ADJ - GHIN', email: 'ipsum@loremipsum.com', phone: '(000) 000-0000', notes: 'Player Notes', pro: true },
    { id: 'p3', avatar: 'placeholder', name: 'First Last', handicap: '+1.3/1 ADJ - GHIN', email: 'ipsum@loremipsum.com', phone: '(000) 000-0000', notes: 'Player Notes', pro: true },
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
  orders: [
    {
      id: 'o1',
      number: '#00000',
      buyer: 'First Last',
      email: 'Email Address',
      phone: 'Phone Number',
      paymentType: '[Payment Type]',
      dateTime: '12:00 AM on Jan 1, 2026',
      orderType: 'Online Order',
      amount: '$1,000.00',
      status: 'Paid',
      lineItems: [
        { name: 'Package Name', amount: '$00.00', note: '2 x $0.00' },
        { name: 'Package Name', amount: '$00.00', note: '2 x $0.00' },
        { name: 'Package Name', amount: '$00.00', note: '2 x $0.00' },
        { name: 'Donation', amount: '$00.00' },
        { name: 'Fees', amount: '$00.00' },
        { name: 'Discounts', amount: '-$00.00' },
      ],
      total: { amount: '$00.00', method: 'Credit Card ending in *0000', dateTime: '12:00 AM on Mon XX, 20XX' },
      formResponses: [
        { packageName: 'Package Name', question: 'Question', answers: [{ label: 'Answer', value: 'Team Name' }] },
        {
          packageName: 'Package Name',
          question: 'Form Question',
          answers: [
            { label: 'Answer', value: 'Player Name' },
            { label: 'Answer', value: 'Player Name' },
            { label: 'Answer', value: 'Player Name' },
            { label: 'Answer', value: 'Player Name' },
          ],
        },
        { packageName: 'Package Name', question: 'Form Question', answers: [{ label: 'Answer', value: 'Sponsor Name' }] },
      ],
    },
    {
      id: 'o2',
      number: '#00000',
      buyer: 'First Last',
      email: 'Email Address',
      phone: 'Phone Number',
      paymentType: '[Payment Type]',
      dateTime: '12:00 AM on Jan 1, 2026',
      orderType: 'Online Order',
      amount: '$1,000.00',
      status: 'Paid',
      lineItems: [{ name: 'Package Name', amount: '$00.00', note: '2 x $0.00' }],
      total: { amount: '$00.00', method: 'Credit Card ending in *0000', dateTime: '12:00 AM on Mon XX, 20XX' },
    },
  ],
}
