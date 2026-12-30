import { useEffect, useRef, useState } from 'react'
import GSFormSection from '../../gs-lib/components/gs-form-section.jsx'
import GSButton from '../../gs-lib/components/gs-button.jsx'
import GSToggle from '../../gs-lib/components/gs-toggle.jsx'
import {
  verifySignInCode, useRecoveryCode as redeemRecoveryCode, trustDevice, formatAppCode, formatRecoveryCode, TRUST_DAYS,
} from '../../data/twoFactorService'
import { COPY } from '../../data/twoFactorCopy'

// The two ways to verify. Each links to the other.
const MODES = {
  app: {
    intro: 'Enter the code from your two-factor authentication app or ',
    switchLabel: 'use a recovery code.',
    other: 'recovery',
    label: 'Authentication Code',
    placeholder: '000000',
    length: 6,
    format: formatAppCode,
    check: verifySignInCode,
    error: COPY.badCode,
    input: { inputMode: 'numeric', autoComplete: 'one-time-code' },
  },
  recovery: {
    intro: 'Enter a single-use recovery code or ',
    switchLabel: 'the authentication app’s code.',
    other: 'app',
    label: 'Recovery Code',
    placeholder: '0000-0000-0000',
    length: 14,
    format: formatRecoveryCode,
    check: redeemRecoveryCode,
    error: COPY.badRecoveryCode,
    input: { autoComplete: 'off' },
  },
}

// "Account Verification": asked for after the password when two-factor is on,
// taking an authenticator app code or a recovery code.
export default function VerifyCodeStep({ onVerified }) {
  const [mode, setMode] = useState('app')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [trust, setTrust] = useState(false)
  // Counts failed tries: each one remounts the field so GSField shows the
  // error straight away.
  const [attempt, setAttempt] = useState(0)
  const [error, setError] = useState('')
  const fieldRef = useRef(null)
  const current = MODES[mode]
  const ready = code.length === current.length

  useEffect(() => {
    fieldRef.current?.querySelector('input')?.focus()
  }, [mode, attempt])

  const switchMode = () => {
    setMode(current.other)
    setCode('')
    setError('')
    setAttempt(0)
  }

  const verify = async () => {
    if (!ready || busy) return
    setBusy(true)
    const { ok } = await current.check(code)
    if (ok && trust) await trustDevice()
    setBusy(false)
    if (ok) return onVerified()
    setError(current.error)
    setAttempt(n => n + 1)
  }

  return (
    <div className="si-content si-verify">
      <h1>Account Verification</h1>
      <p className="si-subtitle">{current.intro}<button type="button" className="si-link" disabled={busy} onClick={switchMode}>{current.switchLabel}</button></p>

      <div className="si-fields" ref={fieldRef}>
        <GSFormSection
          key={`${mode}-${attempt}`}
          type="vertical"
          fields={[{
            id: `${mode}-code`,
            label: current.label,
            placeholder: current.placeholder,
            type: 'text',
            ...current.input,
            isEditable: true,
            required: true,
            value: code,
            onChange: e => {
              setCode(current.format(e.target.value))
              setError('')
            },
            onSubmit: verify,
            showInitialError: attempt > 0,
            validation: { isValid: () => !error, invalidLabel: error },
          }]}
        />
      </div>

      <div className="si-trust">
        <GSToggle
          label={`Trust this device for ${TRUST_DAYS} days`}
          value={trust}
          onClick={() => setTrust(v => !v)}
          trueDescription="Yes"
          falseDescription="No"
        />
      </div>

      <GSButton type="black" title="Verify" isFocusable isDisabled={!ready} isLoading={busy} onClick={verify} />

      <p>Having troubles getting verified? <button type="button" className="si-link">Get help.</button></p>
    </div>
  )
}
