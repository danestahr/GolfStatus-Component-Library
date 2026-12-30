import { useState } from 'react'
import { faCircleCheck, faClone, faMobileScreen } from '@fortawesome/free-solid-svg-icons'
import GSButton from '../../../gs-lib/components/gs-button'
import GSDivider from '../../../gs-lib/components/gs-divider'
import GSLoadingSpinnerOverlay from '../../../gs-lib/components/gs-loading-spinner-overlay'
import { COPY } from '../../../data/twoFactorCopy'

// Step 1: add the account to an authenticator app, then enter the code it shows
// (`children`). Small screens drop the QR code, since a phone can't scan itself.
export default function ScanStep({ setup, copied, onCopyKey, children }) {
  const [copying, setCopying] = useState(false)
  const copyKey = async () => {
    setCopying(true)
    await onCopyKey()
    setCopying(false)
  }

  return (
    <div className="tfa-scan">
      <div className="tfa-setup-card">
        <div className="tfa-qr-group">
          <div className="tfa-overline">{COPY.scanLabel}</div>
          {setup
            ? <img className="tfa-qr" src={setup.qrImage} alt={COPY.qrAlt} />
            : (
              <div className="tfa-qr" role="status" aria-label={COPY.loading}>
                <GSLoadingSpinnerOverlay style={{ display: 'block', height: '100%' }} />
              </div>
            )}
        </div>

        {/* A shade darker than the default, to show on the grey card */}
        <div className="tfa-scan-divider">
          <GSDivider style={{ height: '100%', width: '100%', backgroundColor: '#dcdcdc' }} />
        </div>

        <div className="tfa-scan-options">
          <div className="tfa-open-app">
            <div className="tfa-overline">{COPY.openInAppLabel}</div>
            <GSButton type="black" title={COPY.openInApp} buttonIcon={faMobileScreen} isDisabled={!setup} isFocusable onClick={() => window.location.assign(setup.uri)} />
          </div>

          <GSDivider style={{ width: '100%', backgroundColor: '#dcdcdc' }} />

          <div className="tfa-key">
            <div className="tfa-overline">{COPY.manualHeading}</div>
            <GSButton type="white" title={copied ? COPY.copied : COPY.copyKey} buttonIcon={copied ? faCircleCheck : faClone} isLoading={copying} isDisabled={!setup} isFocusable onClick={copyKey} />
          </div>
        </div>
      </div>

      {children}
    </div>
  )
}
