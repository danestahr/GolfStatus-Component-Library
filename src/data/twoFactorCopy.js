import googleIosQr from '../assets/authenticators/qr/google-ios.svg'
import googleAndroidQr from '../assets/authenticators/qr/google-android.svg'
import twoFasIosQr from '../assets/authenticators/qr/2fas-ios.svg'
import twoFasAndroidQr from '../assets/authenticators/qr/2fas-android.svg'
import protonIosQr from '../assets/authenticators/qr/proton-ios.svg'
import protonAndroidQr from '../assets/authenticators/qr/proton-android.svg'
import googleLogo from '../assets/authenticators/google.png'
import twoFasLogo from '../assets/authenticators/2fas.png'
import protonLogo from '../assets/authenticators/proton.jpg'

// All two-factor authentication wording, in one place (working draft).
export const AUTHENTICATOR_APPS = [
  {
    name: 'Google Authenticator',
    iosQr: googleIosQr,
    androidQr: googleAndroidQr,
    logo: googleLogo,
    iosUrl: 'https://apps.apple.com/us/app/google-authenticator/id388497605',
    androidUrl: 'https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2&hl=en_US',
  },
  {
    name: '2FA Authenticator',
    iosQr: twoFasIosQr,
    androidQr: twoFasAndroidQr,
    logo: twoFasLogo,
    iosUrl: 'https://apps.apple.com/us/app/2fa-authenticator-2fas/id1217793794',
    androidUrl: 'https://play.google.com/store/apps/details?id=com.twofasapp&hl=en_US',
  },
  {
    name: 'Proton Authenticator',
    iosQr: protonIosQr,
    androidQr: protonAndroidQr,
    logo: protonLogo,
    iosUrl: 'https://apps.apple.com/us/app/proton-authenticator-2fa/id6741758667',
    androidUrl: 'https://play.google.com/store/apps/details?id=proton.android.authenticator&hl=en_US',
  },
]

// Who is signed in, shown on the identity check
export const PROFILE = { name: 'Dane Stahr', email: 'dane@golfstatus.com' }

export const COPY = {
  downloadTitle: name => `Download ${name}`,
  fromAppStore: name => `Download ${name} directly from the App Store.`,
  fromPlayStore: name => `Download ${name} directly from the Google Play Store.`,
  getApp: name => `Get ${name}`,
  storeQrAlt: (name, store) => `QR code for ${name} in the ${store}`,
  identityHeading: 'Account Verification',
  identityPrompt: 'We’ll send you an email to verify access to this account.',
  identitySent: email => `Enter the verification code sent to ${email}.`,
  sendEmail: 'Send verification',
  resend: 'Resend verification',
  emailSent: 'Email sent',
  emailCodeLabel: 'Verification Code',
  verifyAccount: 'Verify Account',
  badEmailCode: 'That code didn’t work. Check the latest email and try again.',
  downloadOn: 'Download on iOS & Android',
  title: 'Two-Factor Authentication',
  enabled: 'Enabled',
  notEnabled: 'Not Enabled',
  loading: 'Loading',

  offHeading: 'Two-Factor Authentication Disabled',
  offBody: 'Add a second step when you sign in. You’ll enter your password, then a 6-digit code from an app on your phone.',
  enableButton: 'Enable two-factor',
  disabledMessage: 'Two-factor authentication is off.',

  onHeading: 'Two-Factor Authentication Enabled',
  onBody: 'To sign in, you’ll need to get a code from your authentication app.',
  disableButton: 'Disable two-factor',
  disable: 'Disable',

  steps: [
    { id: 'scan', label: 'Setup' },
    { id: 'verify', label: 'Confirmation' },
    { id: 'codes', label: 'Recovery' },
  ],

  scanHeading: 'Scan Authentication Code',
  appExplainer: 'Authenticator apps generate one-time passwords that are used to verify your identity when during sign-in.',
  scanLabel: 'Scan with authentication app',
  qrAlt: 'QR code to scan with your authenticator app',
  unableHeading: 'Unable to Scan?',
  unableBody: 'You can use the setup key to manually configure your authenticator app.',
  copyKey: 'Copy key',
  whatHeading: 'What’s an Authentication App?',
  recommend: 'Don’t already use an authentication app? Try one of these:',
  setupTitle: 'Two-Factor Setup',
  verifyHeading: 'Confirmation Code',
  codeLabel: 'App Code',
  badRecoveryCode: 'That recovery code didn’t work. Each code can only be used once.',
  saveContinue: 'Save & Continue',
  badCode: 'That code didn’t work. Codes change every 30 seconds, so try the newest one.',

  recoveryTitle: 'Two-Factor Recovery',
  codesHeading: 'Download Recovery Codes',
  codesWarningTitle: 'Keep your single-use recovery codes in a safe spot!',
  codesWarning: 'If you lose your device and don’t have the recovery codes, you will lose access to your account.',
  download: 'Download',
  copy: 'Copy codes',
  copied: 'Copied',
  copyFailed: 'Couldn’t copy. Select the text and copy it yourself.',
  fileName: 'golfstatus-recovery-codes.txt',


  disableHeading: 'Disable Two-Factor Authentication',
  disablePrompt: 'Are you sure you want to disable two-factor authentication? Enter the code from your authentication app to confirm.',
  authenticated: 'Authenticated',
  codePlaceholder: '000000',

  continue: 'Continue',
  done: 'Done',
}
