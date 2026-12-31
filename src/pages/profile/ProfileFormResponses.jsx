import OrderResponsesListDraft1 from '../../components/orders/OrderResponsesListDraft1.jsx'

// The team-specific and player-specific form responses screens: the same
// UI as the Form Responses screen on the Players & Teams page (/teams),
// locked to one team's or one player's own answers (`playerName` set scopes
// it to that player), with answers editable inline on their tiles.
// `all` unlocks it for a whole order. Adding / deleting whole forms and the bulk edit screen aren't part of the
// profile yet, so those handlers aren't passed.
export default function ProfileFormResponses({ order, packageName, playerName, entityName, onSaveAnswer, all = false, category, readOnly, pendingRef }) {
  if (!order) return null
  return (
    <OrderResponsesListDraft1
      key={`${order.id}:${playerName ?? 'team'}`}
      order={order}
      readOnly={readOnly}
      pendingRef={pendingRef}
      onEditResponses={() => {}}
      onSaveAnswer={(responseIndex, answerIndex, value) => onSaveAnswer(order.id, responseIndex, answerIndex, value)}
      initialSelectedName={playerName}
      initialCategory={category ?? (all ? 'all' : playerName ? 'player' : ['team', 'player'])}
      initialPackageName={packageName}
      // `all`: every response on the order, with the filter dropdown and
      // search (the order's Edit Form Responses screen).
      locked={!all}
      hideSearch={!all}
      entityDisplayName={entityName}
    />
  )
}
