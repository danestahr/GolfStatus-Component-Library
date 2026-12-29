import { useEffect, useRef, useState } from 'react'
import { faCheck, faCircleExclamation, faQrcode, faUserShield } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import AppSidePanel from '../../../components/AppSidePanel'
import GSActionBar from '../../../gs-lib/components/gs-action-bar'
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
import RecoveryCodes from './RecoveryCodes.jsx'
import ScanStep from './ScanStep.jsx'
import AppDownload from './AppDownload.jsx'
import DisableStep from './DisableStep.jsx'
import './TwoFactorPanel.scss'

const emptyEntry = { code: '', error: '', attempt: 0 }

// One side panel that swaps screens:
//   status -> identity -> scan -> verify -> codes -> status   (setup)
//   status -> disable                                          (turn off)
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

  // The send button disappears once the email goes, so move to the code input.
  useEffect(() => {
    if (emailSent && screen === 'identity') contentRef.current?.querySelector('input')?.focus()
  }, [emailSent])

  // Leaves the current screen: verify steps back to the QR code, any other
  // sub-screen returns to status, and status closes.
  const leave = () => {
    if (screen === 'status') onClose()
    else if (screen === 'verify' || screen === 'app') go('scan')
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

  const showCodes = newOnes => {
    setCodes(newOnes)
    go('codes')
    setAnnouncement(`Step 3 of 3: ${COPY.recoveryTitle}`)
  }

  const startIdentity = () => {
    setEmailSent(false)
    setTurnedOff(false)
    go('identity')
    setAnnouncement(COPY.identityHeading)
  }

  // Also used to resend
  const sendEmail = () => {
    if (busy) return
    setEntry(emptyEntry)
    setSending(true)
    run(twoFactor.sendIdentityEmail(), () => {
      setSending(false)
      setEmailSent(true)
      setAnnouncement(COPY.emailSent)
    })
  }

  const startDisable = () => {
    go('disable')
    setAnnouncement(COPY.disableHeading)
  }

  const startSetup = () => {
    setSetup(null)
    setTurnedOff(false)
    go('scan')
    setAnnouncement(`Step 1 of 3: ${COPY.scanHeading}`)
    run(twoFactor.startSetup(), setSetup)
  }

  const entryReady = entry.code.length === 6

  const submit = () => {
    if (!entryReady || busy) return
    if (screen === 'identity') {
      run(twoFactor.confirmIdentity(entry.code), r => (r.ok ? startSetup() : fail(COPY.badEmailCode)))
    } else if (screen === 'verify') {
      run(twoFactor.verifySetupCode(entry.code), r => (r.ok ? showCodes(r.recoveryCodes) : fail(COPY.badCode)))
    } else {
      run(twoFactor.disable(entry.code), r => {
        if (!r.ok) return fail(COPY.badCode)
        go('status')
        setTurnedOff(true)
        setAnnouncement(COPY.disabledMessage)
      })
    }
  }

  const goToStep = (next, number, heading) => {
    go(next)
    setAnnouncement(`Step ${number} of 3: ${heading}`)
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
          <GSEmptyList
            title={status.enabled ? COPY.onHeading : COPY.offHeading}
            detail={status.enabled ? COPY.onBody : COPY.offBody}
            actions={status.enabled ? [
              { title: COPY.disableButton, type: 'light-grey', isFocusable: true, onClick: startDisable },
            ] : [
              { title: COPY.enableButton, type: 'black', isFocusable: true, onClick: startIdentity },
            ]}
          />
        </>
      ),
    },

    identity: {
      content: (
        <>
          <div className="tfa-header tfa-status-header">
            <GSActionBar type="x-large-pad H3" header={<><FontAwesomeIcon icon={faUserShield} />{COPY.identityHeading}</>} />
          </div>
          <IdentityStep sent={emailSent} sending={sending} onSend={sendEmail}>
            {codeField(COPY.emailCodeLabel, false, {
              placeholder: COPY.emailCodeLabel,
            })}
          </IdentityStep>
        </>
      ),
      // The Verify button spins while the code is checked
      actions: emailSent ? enterActions(COPY.verifyAccount).map((action, i) => (
        i === 1 ? { ...action, isDisabled: !entryReady, isLoading: busy && !sending } : action
      )) : undefined,
    },

    scan: {
      content: (
        <>
          {stepper('scan')}
          <div className="tfa-header">
            <GSActionBar type="x-large-pad H3" header={COPY.scanHeading} />
          </div>
          <ScanStep setup={setup} copied={copied === 'manual'} onCopyKey={() => copy('manual', setup.manualCode)}
            onSelectApp={selected => {
              setApp(selected)
              go('app')
              setAnnouncement(COPY.downloadTitle(selected.name))
            }}
          />
        </>
      ),
      actions: stepActions({
        onBack: leave,
        onContinue: () => goToStep('verify', 2, COPY.verifyHeading),
        isDisabled: !setup,
        continueLabel: COPY.continue,
      }),
    },

    // Opened from step 1; going back keeps the same QR code
    app: app && {
      content: (
        <>
          <div className="tfa-header">
            <GSActionBar type="x-large-pad H3" header={COPY.downloadTitle(app.name)} />
          </div>
          <AppDownload app={app} />
        </>
      ),
      actions: [{ name: COPY.done, type: 'light-grey', action: () => go('scan') }],
    },

    verify: {
      content: (
        <>
          {stepper('verify')}
          <div className="tfa-header">
            <GSActionBar type="x-large-pad H3" header={COPY.verifyHeading} />
          </div>
          <div className="tfa-verify">{codeField(COPY.codeLabel, true)}</div>
        </>
      ),
      actions: enterActions(COPY.saveContinue),
    },

    codes: {
      content: (
        <>
          {stepper('codes')}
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

    disable: {
      content: (
        <>
          <div className="tfa-header tfa-status-header tfa-status-header--danger">
            <GSActionBar type="x-large-pad H3" header={<><FontAwesomeIcon icon={faCircleExclamation} />{COPY.disableHeading}</>} />
          </div>
          <DisableStep>
            {codeField(COPY.codeLabel, false, { placeholder: COPY.codePlaceholder })}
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
            : ['identity', 'disable'].includes(screen) ? COPY.identityHeading
            : screen === 'codes' ? COPY.recoveryTitle
            : ['scan', 'verify'].includes(screen) ? COPY.setupTitle : COPY.title}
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
