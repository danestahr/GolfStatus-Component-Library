import { useState } from 'react'
import { faCircleUser, faGripLines, faPen, faPlus } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import GSActionBar from '../../gs-lib/components/gs-action-bar'
import GSFormSection from '../../gs-lib/components/gs-form-section'
import GSinput from '../../gs-lib/components/gs-input'
import GSButton from '../../gs-lib/components/gs-button'
import { avatarFor } from './profileAvatars'
import './EditTeamFields.scss'

// The Edit Team screen (Figma "Composite - Edit"). Fully controlled: the page
// that owns the profile's single side panel holds the draft and the Save /
// Cancel buttons, and renders this in place of the team overview.
// Draft: { name, fullName, email, phone, textUpdates, players }.
export default function EditTeamFields({ draft, onChange, onAddPlayer, onEditPlayer, canAddPlayer }) {
  const [dragIndex, setDragIndex] = useState(null)

  const movePlayer = to => {
    if (dragIndex == null || dragIndex === to) return
    const players = [...draft.players]
    const [moved] = players.splice(dragIndex, 1)
    players.splice(to, 0, moved)
    onChange({ players })
    setDragIndex(to)
  }

  const contactPlayer = draft.players.find(p => p.mainContact)

  return (
    <div className="etf">
      <GSActionBar type="form-header H2" header="Edit Team" />

      <GSFormSection
        type="vertical xx-large-gap"
        fields={[
          {
            label: 'Team Name',
            isEditable: true,
            customView: true,
            value: <GSinput placeholder="Team Name" textValue={draft.name} onChange={e => onChange({ name: e.target.value })} />,
          },
        ]}
      />

      <GSFormSection
        title="Players"
        type="vertical xx-large-gap"
        sectionActions={canAddPlayer ? [{ buttonTitle: 'Add Player', buttonIcon: faPlus, type: 'black', actionClick: onAddPlayer }] : []}
        fields={[
          {
            label: 'Players',
            required: true,
            isEditable: true,
            customView: true,
            value: (
              <div className="etf-players">
                {draft.players.map((player, i) => (
                  <div
                    key={player.id}
                    className={`etf-player-row${dragIndex === i ? ' etf-player-row--dragging' : ''}`}
                    onDragOver={e => e.preventDefault()}
                    onDragEnter={() => movePlayer(i)}
                  >
                    <div className="etf-player">
                      <img className="etf-player-photo" src={avatarFor(player)} alt="" />
                      <div className="etf-player-info">
                        <div className="etf-bold">{player.name}</div>
                        <div className="etf-muted">{player.email}</div>
                        <div className="etf-muted">{player.phone}</div>
                      </div>
                      {player.mainContact && (
                        <FontAwesomeIcon className="etf-contact" icon={faCircleUser} title="Team contact" aria-label="Team contact" role="img" />
                      )}
                      <GSButton buttonIcon={faPen} type="light-grey icon" isFocusable onClick={() => onEditPlayer(player)} />
                    </div>
                    <span
                      className="etf-grip"
                      aria-label="Drag to reorder"
                      draggable
                      onDragStart={() => setDragIndex(i)}
                      onDragEnd={() => setDragIndex(null)}
                    >
                      <FontAwesomeIcon icon={faGripLines} />
                    </span>
                  </div>
                ))}
              </div>
            ),
          },
        ]}
      />

      {!contactPlayer && (
      <GSFormSection
        title="Contact Information"
        type="vertical xx-large-gap"
        fields={[
          {
            label: 'Full Name',
            required: true,
            isEditable: true,
            customView: true,
            value: <GSinput placeholder="First Last" textValue={draft.fullName} onChange={e => onChange({ fullName: e.target.value })} />,
          },
          {
            label: 'Email Address',
            isEditable: true,
            customView: true,
            value: <GSinput placeholder="email@emailaddress.com" textValue={draft.email} onChange={e => onChange({ email: e.target.value })} />,
          },
          {
            label: 'Phone Number',
            isEditable: true,
            customView: true,
            value: <GSinput placeholder="0000000000" textValue={draft.phone} onChange={e => onChange({ phone: e.target.value })} />,
          },
        ]}
      />
      )}
    </div>
  )
}
