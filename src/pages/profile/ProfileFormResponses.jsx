import OrderResponsesListDraft1 from '../../components/orders/OrderResponsesListDraft1.jsx'

// The team-specific and player-specific form responses screens: the same
// UI as the Form Responses screen on the Players & Teams page (/teams),
// locked to one team's or one player's own answers (`playerName` set scopes
// it to that player), with answers editable inline on their tiles.
// Adding / deleting whole forms and the bulk edit screen aren't part of the
// profile yet, so those handlers aren't passed.
export default function ProfileFormResponses({ order, packageName, playerName, entityName, onSaveAnswer }) {
  if (!order) return null
  return (
    <OrderResponsesListDraft1
      key={`${order.id}:${playerName ?? 'team'}`}
      order={order}
      onEditResponses={() => {}}
      onSaveAnswer={(responseIndex, answerIndex, value) => onSaveAnswer(order.id, responseIndex, answerIndex, value)}
      initialSelectedName={playerName}
      initialCategory={playerName ? 'player' : ['team', 'player']}
      initialPackageName={packageName}
      locked
      hideSearch
      entityDisplayName={entityName}
    />
  )
}
