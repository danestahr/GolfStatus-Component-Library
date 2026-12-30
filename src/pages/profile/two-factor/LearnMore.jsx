import { faArrowRight } from '@fortawesome/free-solid-svg-icons'
import GSButton from '../../../gs-lib/components/gs-button'
import { AUTHENTICATOR_APPS, COPY } from '../../../data/twoFactorCopy'

// What an authenticator app is, and a few to choose from
export default function LearnMore({ onSelectApp }) {
  return (
    <div className="tfa-learn">
      <p className="tfa-muted">{COPY.appExplainer}</p>
      <p className="tfa-muted">{COPY.favoriteApp}</p>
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
  )
}
