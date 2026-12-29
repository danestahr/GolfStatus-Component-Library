import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEye, faEyeSlash, faScrewdriverWrench, faCircleXmark } from '@fortawesome/free-solid-svg-icons'
import GSFormSection from '../../gs-lib/components/gs-form-section.jsx'
import GSButton from '../../gs-lib/components/gs-button.jsx'
import { getStatus } from '../../data/twoFactorService'
import VerifyCodeStep from './VerifyCodeStep.jsx'
import logo from '../../assets/GS_Logo.svg'
import './SignInPage.scss'
import { faApple } from '../../data/brandIcons'

// Prototype of auth.golfstatus.com. Nothing typed here is sent or stored:
// submitting moves on to the profile prototype, by way of the app code step
// when two-factor is on.
export default function SignInPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showNotice, setShowNotice] = useState(true)
  const [verifying, setVerifying] = useState(false)
  const [busy, setBusy] = useState(false)
  const canSubmit = email.trim() !== '' && password !== ''

  const signIn = async () => {
    if (!canSubmit || busy) return
    setBusy(true)
    const { enabled } = await getStatus()
    setBusy(false)
    if (enabled) setVerifying(true)
    else navigate('/profile')
  }

  return (
    <div className="si-page">
      <header className="si-header">
        <img src={logo} alt="" />
        <span>GolfStatus</span>
      </header>

      {!verifying && showNotice && (
        <div className="si-notice">
          <FontAwesomeIcon icon={faScrewdriverWrench} className="si-notice-icon" />
          <p>GolfStatus will be closed December 31–January 1. You may still contact us at support@golfstatus.com during this time, and we’ll respond to your inquiries upon our return.</p>
          <GSButton type="transparent icon" buttonIcon={faCircleXmark} title="Dismiss notice" isFocusable onClick={() => setShowNotice(false)} />
        </div>
      )}

      {verifying ? <VerifyCodeStep onVerified={() => navigate('/profile')} /> : <div className="si-content">
        <h1>Sign In</h1>
        <p className="si-subtitle">New to GolfStatus? <button type="button" className="si-link">Create Account.</button></p>

        <div className="si-fields">
          <GSFormSection
            type="vertical xx-large-gap"
            fields={[
              {
                id: 'email',
                label: 'Email Address',
                type: 'email',
                placeholder: 'Email Address',
                isEditable: true,
                required: true,
                value: email,
                onChange: e => setEmail(e.target.value),
                onSubmit: signIn,
              },
              {
                id: 'password',
                label: 'Password',
                type: showPassword ? 'text' : 'password',
                placeholder: 'Password',
                isEditable: true,
                required: true,
                value: password,
                onChange: e => setPassword(e.target.value),
                onSubmit: signIn,
                rightIcon: showPassword ? faEyeSlash : faEye,
                rightIconClick: () => setShowPassword(v => !v),
              },
            ]}
          />
        </div>

        <p className="si-help">Having trouble getting signed in? <button type="button" className="si-link">Get help.</button></p>

        <GSButton type="black" title="Sign In" isFocusable isDisabled={!canSubmit} isLoading={busy} onClick={signIn} />

        <div className="si-social">
          <span>Continue with</span>
          <GSButton type="light-grey icon" buttonIcon={faApple} title="Continue with Apple" isFocusable />
        </div>
      </div>}
    </div>
  )
}
