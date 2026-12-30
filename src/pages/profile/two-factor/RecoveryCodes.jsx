import { faCheck, faCircleArrowDown, faCircleExclamation, faClone } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import GSButton from '../../../gs-lib/components/gs-button'
import { COPY } from '../../../data/twoFactorCopy'

// Step 3: download or copy the codes. On phones both actions are icon-only.
export default function RecoveryCodes({ codes, copied, onCopy, onDownload }) {
  return (
    <>
      <div className="tfa-header tfa-recovery-bar">
        <h3>{COPY.recoveryTitle}</h3>
        <div className="tfa-recovery-download">
          <GSButton type="black" buttonIcon={faCircleArrowDown} title={COPY.download} ariaLabel={COPY.download} isFocusable onClick={onDownload} />
        </div>
        <GSButton type="light-grey icon" buttonIcon={copied ? faCheck : faClone} ariaLabel={copied ? COPY.copied : COPY.copy} isFocusable onClick={onCopy} />
      </div>

      <div className="tfa-recovery">
        <div className="tfa-recovery-warning">
          <FontAwesomeIcon icon={faCircleExclamation} />
          <div>
            <strong>{COPY.codesWarningTitle}</strong>
            <p>{COPY.codesWarning}</p>
          </div>
        </div>

        <ul className="tfa-codes">
          {codes.map(code => <li key={code}><code>{code}</code></li>)}
        </ul>
      </div>
    </>
  )
}
