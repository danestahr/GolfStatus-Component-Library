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
  identitySent: email => `Enter the verification code sent to ${email}.`,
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
    { id: 'identity', label: 'Verification' },
    { id: 'scan', label: 'Setup', smallLabel: 'App setup' },
    { id: 'codes', label: 'Recovery' },
  ],

  appExplainer: 'Authenticator apps generate one-time passwords that are used to verify your identity when you sign in.',
  scanLabel: 'Scan with authentication app',
  qrAlt: 'QR code to scan with your authenticator app',
  copyKey: 'Copy key',
  learnMore: 'Learn more',
  favoriteApp: 'If you don’t already have a favorite app, try one of these:',
  manualHeading: 'Enter Key Manually',
  whatHeading: 'What’s an Authentication App?',
  setupTitle: 'Two-Factor Setup',
  setupHeading: 'Two-Factor Authentication Setup',
  codeLabel: 'App Code',
  badRecoveryCode: 'That recovery code didn’t work. Each code can only be used once.',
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
  disablePrompt: 'Are you sure you want to disable two-factor authentication? Enter a code from your authentication app, or a recovery code, to confirm.',
  useRecovery: 'Use a recovery code',
  useApp: 'Use an app code',
  recoveryLabel: 'Recovery Code',
  recoveryPlaceholder: '0000-0000-0000',
  badOwnerRecovery: 'That recovery code didn’t work. Each code can only be used once.',

  appRow: 'Authentication app',
  appRowDetail: 'Move to a new phone or app.',
  changeApp: 'Change app',
  codesRow: 'Recovery codes',
  codesLeft: count => `${count} of 10 left`,
  newCodes: 'Generate new',
  deviceRow: 'This device is trusted',
  deviceRowDetail: date => `No code needed to sign in until ${date}.`,
  forgetDevice: 'Forget',
  deviceForgotten: 'This device is no longer trusted.',

  changeHeading: 'Change Authentication App',
  changePrompt: 'Confirm it’s you. Your current app keeps working until the new one is set up.',
  regenerateHeading: 'Generate Recovery Codes',
  regeneratePrompt: 'Enter the code from your authentication app. Your old recovery codes will stop working.',
  generate: 'Generate',
  openInAppLabel: 'Open authentication app',
  openInApp: 'Select an App',
  authenticated: 'Authenticated',
  codePlaceholder: '000000',

  continue: 'Continue',
  done: 'Done',
}
