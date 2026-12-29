import { faPaperPlane } from '@fortawesome/free-solid-svg-icons'
import GSButton from '../../../gs-lib/components/gs-button'
import { COPY, PROFILE } from '../../../data/twoFactorCopy'
import avatar from '../../../assets/profile/avatar.png'

// Comes before setup. The profile card stays put; once the email is sent its
// button becomes "Resend" and the code input (`children`) appears below.
export default function IdentityStep({ sent, sending, onSend, children }) {
  return (
    <>
      <div className="tfa-identity">
        <p className="tfa-muted">{sent ? COPY.identitySent(PROFILE.email) : COPY.identityPrompt}</p>
        <div className="tfa-profile">
          <img src={avatar} alt="" />
          <div className="tfa-profile-text">
            <strong>{PROFILE.name}</strong>
            <span className="tfa-muted">{PROFILE.email}</span>
          </div>
          <GSButton
            type={sent ? 'light-grey' : 'black'}
            buttonIcon={faPaperPlane}
            title={sent ? COPY.resend : COPY.sendEmail}
            isLoading={sending}
            isFocusable
            onClick={onSend}
          />
        </div>
      </div>
      {sent && <div className="tfa-verify">{children}</div>}
    </>
  )
}
