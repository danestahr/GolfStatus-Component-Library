import GSButton from '../../../gs-lib/components/gs-button'
import GSDivider from '../../../gs-lib/components/gs-divider'
import { COPY } from '../../../data/twoFactorCopy'
import { faAndroid, faApple } from '../../../data/brandIcons'

const STORES = [
  { url: 'iosUrl', qr: 'iosQr', icon: faApple, name: 'App Store', description: COPY.fromAppStore },
  { url: 'androidUrl', qr: 'androidQr', icon: faAndroid, name: 'Google Play Store', description: COPY.fromPlayStore },
]

// One app's download page: a card per store. The QR codes are for getting the
// app onto a phone from a computer, so they're hidden on small screens.
export default function AppDownload({ app }) {
  return (
    <div className="tfa-download">
      {STORES.map((store, i) => (
        <div className="tfa-download-slot" key={store.url}>
          {i > 0 && (
            <div className="tfa-scan-divider">
              <GSDivider style={{ height: '100%', width: '100%' }} />
            </div>
          )}
          <div className="tfa-store">
            <div className="tfa-app-info">
              <img className="tfa-app-logo tfa-app-logo--large" src={app.logo} alt="" />
              <div>
                <strong>{COPY.downloadTitle(app.name)}</strong>
                <p className="tfa-muted">{store.description(app.name)}</p>
              </div>
            </div>
            <GSButton
              type="black"
              buttonIcon={store.icon}
              title={COPY.getApp(app.name)}
              isFocusable
              onClick={() => window.open(app[store.url], '_blank', 'noopener')}
            />
            <div className="tfa-store-qr">
              <GSDivider style={{ width: '100%' }} />
              <img src={app[store.qr]} alt={COPY.storeQrAlt(app.name, store.name)} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
