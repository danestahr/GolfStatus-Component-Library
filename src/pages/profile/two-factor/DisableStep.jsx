import { faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { COPY, PROFILE } from '../../../data/twoFactorCopy'
import avatar from '../../../assets/profile/avatar.png'

// Turning two-factor off takes a code from the authenticator app (`children`).
export default function DisableStep({ children }) {
  return (
    <div className="tfa-identity tfa-disable-step">
      <div className="tfa-disable-intro">
        <p className="tfa-muted">{COPY.disablePrompt}</p>
        <div className="tfa-disable">
          <div className="tfa-disable-profile">
            <img src={avatar} alt="" />
            <div>
              <strong>{PROFILE.name}</strong>
              <span className="tfa-muted">{PROFILE.email}</span>
            </div>
          </div>
          {/* Phones keep just the check */}
          <span className="tfa-pill" role="img" aria-label={COPY.authenticated}>
            <FontAwesomeIcon icon={faCircleCheck} />
            <span>{COPY.authenticated}</span>
          </span>
        </div>
      </div>
      {children}
    </div>
  )
}
