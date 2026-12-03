import { faCircleExclamation } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { avatarFor } from './profileAvatars'
import './RemovePlayerConfirm.scss'

// The Remove Player confirmation (Figma "Composite - Remove"): who's about
// to go, in a red-outlined card. Remove / Cancel live in the panel's bottom
// bar, owned by the page.
export default function RemovePlayerConfirm({ player }) {
  return (
    <div>
      <div className="rpc-header">
        <FontAwesomeIcon icon={faCircleExclamation} />
        <h3>Remove Player</h3>
      </div>
      <div className="rpc-body">
        <p>Are you sure you want to delete this player?</p>
        {player && (
          <div className="rpc-card">
            <img src={avatarFor(player)} alt="" />
            <div>
              <div className="rpc-bold">{player.name} ({player.adjustment ?? '+1.3/1 ADJ'})</div>
              <div className="rpc-muted">{player.email}</div>
              <div className="rpc-muted">{player.phone}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
