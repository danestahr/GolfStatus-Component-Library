import { useEffect, useRef, useState } from 'react'
import { faCheck, faCircleExclamation, faQrcode, faUserShield } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import AppSidePanel from '../../../components/AppSidePanel'
import GSActionBar from '../../../gs-lib/components/gs-action-bar'
import GSButton from '../../../gs-lib/components/gs-button'
import GSEmptyList from '../../../gs-lib/components/gs-empty-list'
import GSItemInfo from '../../../gs-lib/components/gs-item-info'
import GSPageBanner from '../../../gs-lib/components/gs-page-banner'
import GSLoadingSpinnerOverlay from '../../../gs-lib/components/gs-loading-spinner-overlay'
import QuickStartStepper from '../../tournaments/quick-start/QuickStartStepper.jsx'
import { stepActions } from '../../tournaments/quick-start/stepActions.js'
import '../../tournaments/quick-start/QuickStartPanel.scss'
import * as twoFactor from '../../../data/twoFactorService'
import { COPY, PROFILE } from '../../../data/twoFactorCopy'
import CodeField from './CodeField.jsx'
import IdentityStep from './IdentityStep.jsx'
import LearnMore from './LearnMore.jsx'
import RecoveryCodes from './RecoveryCodes.jsx'
import ScanStep from './ScanStep.jsx'
import AppDownload from './AppDownload.jsx'
import DisableStep from './DisableStep.jsx'
import './TwoFactorPanel.scss'

const emptyEntry = { code: '', error: '', attempt: 0 }

// One side panel that swaps screens:
//   status -> learn -> app                                     (about the apps)
//   status -> identity -> scan -> codes -> status   (setup)
//   status -> disable                                          (turn off)
//   status -> confirm -> scan -> codes -> status     (change app)
//   status -> confirm -> codes -> status                       (new codes)
export default function TwoFactorPanel({ isOpen, onClose, status, onStatusChange }) {
  const [screen, setScreen] = useState('status')
  const [busy, setBusy] = useState(false)
  const [setup, setSetup] = useState(null)
  const [codes, setCodes] = useState([])
  const [entry, setEntry] = useState(emptyEntry)
  const [copied, setCopied] = useState('')
  const [turnedOff, setTurnedOff] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const [emailSent, setEmailSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [app, setApp] = useState(null)
  // What the confirm screen is for: 'change' or 'regenerate'
  const [purpose, setPurpose] = useState('change')
  const [recovery, setRecovery] = useState(false)
  // True when the codes screen shows a new set rather than the end of setup
  const [regenerated, setRegenerated] = useState(false)
  const contentRef = useRef(null)
  const panelRef = useRef(null)
  // Bumped on every screen change, so a slow reply can't move a screen the
  // user has already left.
  const visit = useRef(0)

  const go = next => {
    visit.current += 1
    setScreen(next)
    setBusy(false)
    setSending(false)
    setEntry(emptyEntry)
    setCopied('')
    setRecovery(false)
  }

  useEffect(() => {
    if (isOpen) {
      go('status')
      setTurnedOff(false)
      setAnnouncement('')
    }
  }, [isOpen])

  // A closed panel stays in the page (so it can slide out) but can't be focused.
  useEffect(() => { panelRef.current.inert = !isOpen }, [isOpen])

  // Focus the content on open and on each screen change.
  useEffect(() => {
    if (isOpen) contentRef.current?.focus({ preventScroll: true })
  }, [isOpen, screen])

  // Once the email has gone, move to the code input.
  useEffect(() => {
    if (emailSent && screen === 'identity') contentRef.current?.querySelector('input')?.focus()
  }, [emailSent])

  // Leaves the current screen: an app's download page goes back to the list of
  // apps, any other sub-screen returns to status, and status closes.
  const leave = () => {
    if (screen === 'status') onClose()
    else if (screen === 'app') go('learn')
    else go('status')
  }

  useEffect(() => {
    if (!isOpen) return
    const onKey = e => e.key === 'Escape' && leave()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Runs a service call, ignoring the reply if the user has moved on.
  const run = async (call, onDone) => {
    const started = visit.current
    setBusy(true)
    const result = await call
    onStatusChange()
    if (started !== visit.current) return
    setBusy(false)
    onDone(result)
  }

  const fail = message => {
    setEntry(prev => ({ ...prev, error: message, attempt: prev.attempt + 1 }))
    setAnnouncement(message)
  }

  const showCodes = (newOnes, isRegenerated = false) => {
    setCodes(newOnes)
    setRegenerated(isRegenerated)
    go('codes')
    setAnnouncement(isRegenerated ? COPY.recoveryTitle : `Step 3 of 3: ${COPY.recoveryTitle}`)
  }

  const startConfirm = next => {
    setPurpose(next)
    setTurnedOff(false)
    go('confirm')
    setAnnouncement(next === 'change' ? COPY.changeHeading : COPY.regenerateHeading)
  }

  const forgetDevice = () => run(twoFactor.forgetDevice(), () => {
    setBusy(false)
    setAnnouncement(COPY.deviceForgotten)
  })

  const switchCodeKind = () => {
    setRecovery(v => !v)
    setEntry(emptyEntry)
  }

  // Also used to resend
  const sendEmail = () => {
    setEntry(emptyEntry)
    setSending(true)
    run(twoFactor.sendIdentityEmail(), () => {
      setSending(false)
      setEmailSent(true)
      setAnnouncement(COPY.emailSent)
    })
  }

  // The email goes as soon as setup is started
  const startIdentity = () => {
    setEmailSent(false)
    setTurnedOff(false)
    go('identity')
    setAnnouncement(`Step 1 of 3: ${COPY.identityHeading}`)
    sendEmail()
  }

  const startLearn = () => {
    setTurnedOff(false)
    go('learn')
    setAnnouncement(COPY.whatHeading)
  }

  const startDisable = () => {
    go('disable')
    setAnnouncement(COPY.disableHeading)
  }

  const startSetup = () => {
    setSetup(null)
    setTurnedOff(false)
    go('scan')
    setAnnouncement(`Step 2 of 3: ${COPY.setupHeading}`)
    run(twoFactor.startSetup(), setSetup)
  }

  const entryReady = entry.code.length === (recovery ? 14 : 6)

  const submit = () => {
    if (!entryReady || busy) return
    if (screen === 'identity') {
      run(twoFactor.confirmIdentity(entry.code), r => (r.ok ? startSetup() : fail(COPY.badEmailCode)))
    } else if (screen === 'scan') {
      run(twoFactor.verifySetupCode(entry.code), r => (r.ok ? showCodes(r.recoveryCodes) : fail(COPY.badCode)))
    } else if (screen === 'confirm' && purpose === 'regenerate') {
      run(twoFactor.regenerateRecoveryCodes(entry.code), r => (r.ok ? showCodes(r.recoveryCodes, true) : fail(COPY.badCode)))
    } else if (screen === 'confirm') {
      run(twoFactor.confirmOwner(entry.code), r => (r.ok ? startSetup() : fail(recovery ? COPY.badOwnerRecovery : COPY.badCode)))
    } else {
      run(twoFactor.disable(entry.code), r => {
        if (!r.ok) return fail(recovery ? COPY.badOwnerRecovery : COPY.badCode)
        go('status')
        setTurnedOff(true)
        setAnnouncement(COPY.disabledMessage)
      })
    }
  }

  const copy = async (what, text) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      setAnnouncement(COPY.copyFailed)
      return false
    }
    setCopied(what)
    setAnnouncement(COPY.copied)
    return true
  }

  const copyCodes = () => copy('codes', codes.join('\n'))

  const downloadCodes = () => {
    const url = URL.createObjectURL(new Blob([codes.join('\n') + '\n'], { type: 'text/plain' }))
    const link = document.createElement('a')
    link.href = url
    link.download = COPY.fileName
    link.click()
    URL.revokeObjectURL(url)
  }

  const codeField = (label, clearable, extra) => (
    <CodeField
      {...extra}
      clearable={clearable}
      label={label}
      value={entry.code}
      error={entry.error}
      attempt={entry.attempt}
      onChange={code => setEntry(prev => ({ ...prev, code, error: '' }))}
      onSubmit={submit}
    />
  )

  // A code from the app, or a recovery code if the phone is gone
  const ownerField = () => (
    <>
      <CodeField
        key={recovery ? 'recovery' : 'app'}
        recovery={recovery}
        label={recovery ? COPY.recoveryLabel : COPY.codeLabel}
        placeholder={recovery ? COPY.recoveryPlaceholder : COPY.codePlaceholder}
        value={entry.code}
        error={entry.error}
        attempt={entry.attempt}
        onChange={code => setEntry(prev => ({ ...prev, code, error: '' }))}
        onSubmit={submit}
      />
      <button type="button" className="tfa-link" disabled={busy} onClick={switchCodeKind}>
        {recovery ? COPY.useApp : COPY.useRecovery}
      </button>
    </>
  )

  const settingRow = (title, detail, buttonTitle, onClick) => (
    <div className="tfa-setting" key={title}>
      <div>
        <strong>{title}</strong>
        <span>{detail}</span>
      </div>
      <GSButton type="light-grey" title={buttonTitle} isFocusable onClick={onClick} />
    </div>
  )

  const stepper = active => {
    const index = COPY.steps.findIndex(s => s.id === active)
    const done = COPY.steps.slice(0, index).map(s => s.id)
    return <QuickStartStepper stages={COPY.steps} activeId={active} enabledIds={[...done, active]} doneIds={done} />
  }

  const enterActions = continueLabel => stepActions({
    onBack: leave,
    onContinue: submit,
    isDisabled: busy || !entryReady,
    continueLabel,
  })

  const screens = {
    status: !status ? {
      content: <GSLoadingSpinnerOverlay mainText={COPY.loading} />,
    } : {
      content: (
        <>
          <div className={`tfa-header tfa-status-header${status.enabled ? ' tfa-status-header--on' : ''}`}>
            <GSActionBar type="x-large-pad H3" header={<><FontAwesomeIcon icon={faQrcode} />{COPY.title}</>} />
          </div>
          {/* Change app, new recovery codes and the trusted device are hidden for now
          {status.enabled && (
            <div className="tfa-settings">
              {settingRow(COPY.appRow, COPY.appRowDetail, COPY.changeApp, () => startConfirm('change'))}
              {settingRow(COPY.codesRow, COPY.codesLeft(status.recoveryCodesLeft), COPY.newCodes, () => startConfirm('regenerate'))}
              {status.trustedUntil && settingRow(
                COPY.deviceRow,
                COPY.deviceRowDetail(new Date(status.trustedUntil).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })),
                COPY.forgetDevice,
                forgetDevice,
              )}
            </div>
          )}
          */}
          <div className={`tfa-state${status.enabled ? ' tfa-state--on' : ''}`}>
            <GSEmptyList
              title={status.enabled ? COPY.onHeading : COPY.offHeading}
              detail={status.enabled ? COPY.onBody : COPY.offBody}
              actions={status.enabled ? [
                { title: COPY.disableButton, type: 'white', isFocusable: true, onClick: startDisable },
              ] : [
                { title: COPY.enableButton, type: 'black', isFocusable: true, onClick: startIdentity },
                { title: COPY.learnMore, type: 'white', isFocusable: true, onClick: startLearn },
              ]}
            />
          </div>
        </>
      ),
    },

    learn: {
      content: (
        <>
          <div className="tfa-header">
            <GSActionBar type="x-large-pad H3" header={COPY.whatHeading} />
          </div>
          <LearnMore
            onSelectApp={selected => {
              setApp(selected)
              go('app')
              setAnnouncement(COPY.downloadTitle(selected.name))
            }}
          />
        </>
      ),
      actions: [{ name: COPY.done, type: 'light-grey', action: () => go('status') }],
    },

    identity: {
      content: (
        <>
          {stepper('identity')}
          <div className="tfa-header tfa-status-header">
            <GSActionBar type="x-large-pad H3" header={<><FontAwesomeIcon icon={faUserShield} />{COPY.identityHeading}</>} />
          </div>
          <IdentityStep sending={sending} onResend={() => !busy && sendEmail()}>
            {codeField(COPY.emailCodeLabel, false, {
              placeholder: COPY.emailCodeLabel,
            })}
          </IdentityStep>
        </>
      ),
      // The Verify button spins while the code is checked
      actions: enterActions(COPY.verifyAccount).map((action, i) => (
        i === 1 ? { ...action, isDisabled: !entryReady || sending, isLoading: busy && !sending } : action
      )),
    },

    scan: {
      content: (
        <>
          {stepper('scan')}
          <div className="tfa-header">
            <GSActionBar type="x-large-pad H3" header={COPY.setupHeading} />
          </div>
          <ScanStep setup={setup} copied={copied === 'manual'} onCopyKey={() => copy('manual', setup.manualCode)}>
            {codeField(COPY.codeLabel, true)}
          </ScanStep>
        </>
      ),
      // The Continue button spins while the code is checked
      actions: enterActions(COPY.continue).map((action, i) => (
        i === 1 ? { ...action, isLoading: busy && !!setup } : action
      )),
    },

    // Opened from Learn more
    app: app && {
      content: (
        <>
          <div className="tfa-header">
            <GSActionBar type="x-large-pad H3" header={COPY.downloadTitle(app.name)} />
          </div>
          <AppDownload app={app} />
        </>
      ),
      actions: [{ name: COPY.done, type: 'light-grey', action: () => go('learn') }],
    },

    codes: {
      content: (
        <>
          {!regenerated && stepper('codes')}
          <div className="tfa-header">
            <GSActionBar type="x-large-pad H3" header={COPY.recoveryTitle} />
          </div>
          <RecoveryCodes codes={codes} copied={copied === 'codes'} onCopy={copyCodes} onDownload={downloadCodes} />
        </>
      ),
      actions: stepActions({
        onBack: leave,
        onContinue: () => {
          go('status')
          setAnnouncement(`${COPY.onHeading}. ${COPY.onBody}`)
        },
        continueLabel: COPY.done,
      }),
    },

    confirm: {
      content: (
        <>
          <div className="tfa-header">
            <GSActionBar type="x-large-pad H3" header={purpose === 'change' ? COPY.changeHeading : COPY.regenerateHeading} />
          </div>
          <div className="tfa-verify">
            <p className="tfa-prompt">{purpose === 'change' ? COPY.changePrompt : COPY.regeneratePrompt}</p>
            {purpose === 'change' ? ownerField() : codeField(COPY.codeLabel, false, { placeholder: COPY.codePlaceholder })}
          </div>
        </>
      ),
      actions: enterActions(purpose === 'change' ? COPY.continue : COPY.generate).map((action, i) => (
        i === 1 ? { ...action, isDisabled: !entryReady, isLoading: busy } : action
      )),
    },

    disable: {
      content: (
        <>
          <div className="tfa-header tfa-status-header tfa-status-header--danger">
            <GSActionBar type="x-large-pad H3" header={<><FontAwesomeIcon icon={faCircleExclamation} />{COPY.disableHeading}</>} />
          </div>
          <DisableStep>
            {ownerField()}
          </DisableStep>
        </>
      ),
      actions: enterActions(COPY.disable).map((action, i) => (
        i === 1 ? { ...action, type: 'red', isDisabled: !entryReady, isLoading: busy } : action
      )),
    },
  }

  const current = screens[screen]

  const banner = screen === 'status' && turnedOff ? (
    <GSPageBanner type="success" title={<GSItemInfo icon={faCheck} description={COPY.disabledMessage} />} />
  ) : null

  return (
    <>
      <div className="tfa-announcer" aria-live="polite">{announcement}</div>
      <div ref={panelRef} style={{ display: 'contents' }}>
        <AppSidePanel
          className={`tfa-panel qs-panel${current.actions?.length === 2 ? ' qs-panel--steps' : ''}`}
          isOpen={isOpen}
          onClose={onClose}
          onBack={leave}
          title={screen === 'app' ? COPY.downloadTitle(app.name)
            : screen === 'learn' ? COPY.learnMore
            : ['confirm', 'disable'].includes(screen) ? COPY.identityHeading
            : screen === 'codes' ? COPY.recoveryTitle
            : ['identity', 'scan'].includes(screen) ? COPY.setupTitle : COPY.title}
          banner={banner}
          actions={current.actions}
          actionsKey={screen}
        >
          <div className="tfa" ref={contentRef} tabIndex={-1} key={screen}>
            {current.content}
          </div>
        </AppSidePanel>
      </div>
    </>
  )
}
