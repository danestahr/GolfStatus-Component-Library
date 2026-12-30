import { useState } from 'react'
import { faCircleCheck, faClone } from '@fortawesome/free-solid-svg-icons'
import GSButton from '../../../gs-lib/components/gs-button'
import GSDivider from '../../../gs-lib/components/gs-divider'
import GSLoadingSpinnerOverlay from '../../../gs-lib/components/gs-loading-spinner-overlay'
import { COPY } from '../../../data/twoFactorCopy'

// Step 1: add the account to an authenticator app, then enter the code it shows
// (`children`). Small screens drop the QR code, since a phone can't scan itself, and
// keep the key to copy into the app.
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

        <div className="tfa-key">
          <div className="tfa-key-text">
            <div className="tfa-overline">{COPY.manualHeading}</div>
            {setup && <code className="tfa-key-value">{setup.manualCode}</code>}
          </div>
          <GSButton type="black" title={copied ? COPY.copied : COPY.copyKey} buttonIcon={copied ? faCircleCheck : faClone} isLoading={copying} isDisabled={!setup} isFocusable onClick={copyKey} />
        </div>
      </div>

      {children}
    </div>
  )
}
