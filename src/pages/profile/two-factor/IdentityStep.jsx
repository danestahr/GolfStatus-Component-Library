import { faPaperPlane } from '@fortawesome/free-solid-svg-icons'
import GSButton from '../../../gs-lib/components/gs-button'
import { COPY, PROFILE } from '../../../data/twoFactorCopy'
import avatar from '../../../assets/profile/avatar.png'

// Comes before setup: who the email went to, then the code input (`children`).
export default function IdentityStep({ sending, onResend, children }) {
  return (
    <div className="tfa-identity tfa-identity--verify">
      <div className="tfa-identity-sent">
        <p className="tfa-muted">{COPY.identitySent(PROFILE.email)}</p>
        <div className="tfa-profile">
          <div className="tfa-profile-text">
            <img src={avatar} alt="" />
            <div>
              <strong>{PROFILE.name}</strong>
              <span className="tfa-muted">{PROFILE.email}</span>
            </div>
          </div>
          <GSButton
            type="light-grey"
            buttonIcon={faPaperPlane}
            title={COPY.resend}
            ariaLabel={COPY.resend}
            isLoading={sending}
            isFocusable
            onClick={onResend}
          />
        </div>
      </div>
      {children}
    </div>
  )
}
