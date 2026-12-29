import { useState } from 'react'
import { faArrowRight, faCircleCheck, faClone, faUserPen } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import GSButton from '../../../gs-lib/components/gs-button'
import GSDivider from '../../../gs-lib/components/gs-divider'
import GSLoadingSpinnerOverlay from '../../../gs-lib/components/gs-loading-spinner-overlay'
import { AUTHENTICATOR_APPS, COPY } from '../../../data/twoFactorCopy'

// Step 1: the QR code and setup key on the left, help picking an app on the
// right. The columns stack on small screens.
export default function ScanStep({ setup, copied, onCopyKey, onSelectApp }) {
  const [copying, setCopying] = useState(false)
  const copyKey = async () => {
    setCopying(true)
    await onCopyKey()
    setCopying(false)
  }

  return (
    <div className="tfa-scan">
      <div className="tfa-scan-columns">
        <div className="tfa-scan-column">
          <div className="tfa-qr-card">
            {setup
              ? <img className="tfa-qr" src={setup.qrImage} alt={COPY.qrAlt} />
              : (
                <div className="tfa-qr" role="status" aria-label={COPY.loading}>
                  <GSLoadingSpinnerOverlay style={{ display: 'block', height: '100%' }} />
                </div>
              )}
            <div className="tfa-qr-label">{COPY.scanLabel}</div>
          </div>

          <div className="tfa-key-card">
            <div className="tfa-key-text">
              <FontAwesomeIcon icon={faUserPen} />
              <div>
                <strong>{COPY.unableHeading}</strong>
                <p className="tfa-muted">{COPY.unableBody}</p>
              </div>
            </div>
            <GSButton type="white" title={copied ? COPY.copied : COPY.copyKey} buttonIcon={copied ? faCircleCheck : faClone} isLoading={copying} isDisabled={!setup} isFocusable onClick={copyKey} />
          </div>
        </div>

        <div className="tfa-scan-divider">
          <GSDivider style={{ height: '100%', width: '100%' }} />
        </div>

        <div className="tfa-scan-column tfa-scan-apps">
          <div>
            <strong>{COPY.whatHeading}</strong>
            <p className="tfa-muted">{COPY.appExplainer}</p>
          </div>
          <p className="tfa-muted">{COPY.recommend}</p>
          {AUTHENTICATOR_APPS.map(app => (
            <div className="tfa-app" key={app.name}>
              <div className="tfa-app-info">
                <img className="tfa-app-logo" src={app.logo} alt="" />
                <div>
                  <strong>{app.name}</strong>
                  <p className="tfa-muted">{COPY.downloadOn}</p>
                </div>
              </div>
              <GSButton
                type="light-grey icon"
                buttonIcon={faArrowRight}
                ariaLabel={COPY.downloadTitle(app.name)}
                isFocusable
                onClick={() => onSelectApp(app)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
