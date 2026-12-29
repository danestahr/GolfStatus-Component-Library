import { faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import GSDivider from '../../../gs-lib/components/gs-divider'
import { COPY, PROFILE } from '../../../data/twoFactorCopy'
import avatar from '../../../assets/profile/avatar.png'

// Turning two-factor off takes a code from the authenticator app (`children`).
export default function DisableStep({ children }) {
  return (
    <div className="tfa-identity">
      <p className="tfa-muted">{COPY.disablePrompt}</p>
      <div className="tfa-disable">
        <div className="tfa-disable-profile">
          <img src={avatar} alt="" />
          <div>
            <strong>{PROFILE.name}</strong>
            <span className="tfa-muted">{PROFILE.email}</span>
          </div>
          <span className="tfa-pill">
            <FontAwesomeIcon icon={faCircleCheck} />
            {COPY.authenticated}
          </span>
        </div>
        <div className="tfa-scan-divider">
          <GSDivider style={{ height: '100%', width: '100%' }} />
        </div>
        <div className="tfa-disable-code">{children}</div>
      </div>
    </div>
  )
}
