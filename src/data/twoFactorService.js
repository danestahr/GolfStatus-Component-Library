// Prototype two-factor authentication service. The screens only talk to these
// functions, so a real API can replace this file without changing them.
//
// Authenticator app codes are real: the QR code works with any authenticator
// app and the codes it shows are checked here. It is NOT secure — the secret
// and recovery codes sit in this browser's localStorage. No email is sent, so
// the emailed verification code is always 123456.
import qrcode from 'qrcode-generator'
import { matchStep, newSecret, otpauthUri } from './totp'
import { PROFILE } from './twoFactorCopy'

const DELAY = 600
const EMAIL_CODE = '123456'
const ISSUER = 'GolfStatus'
const STORAGE_KEY = 'gs-two-factor-account'
const OFF = { enabled: false, enabledAt: null, secret: null, usedStep: 0, recoveryCodes: [] }

let account = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? OFF
const save = changes => {
  account = { ...account, ...changes }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(account))
}
// A secret that's been shown but not yet confirmed with a code
let pendingSecret = null

// A phone can only load the logo from a public address, so local runs leave it out
const logoUrl = () => (location.protocol === 'https:' ? `${location.origin}/golfstatus-icon.png` : undefined)

const later = (value, delay = DELAY) => new Promise(resolve => setTimeout(() => resolve(value), delay))

// 12 characters, shown as 0000-0000-0000
const newRecoveryCodes = () => Array.from({ length: 10 }, () =>
  Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, '0'))
    .join('').toUpperCase().match(/.{4}/g).join('-'))

const qrImage = text => {
  const qr = qrcode(0, 'M')
  qr.addData(text)
  qr.make()
  return qr.createDataURL(8, 16)
}

export const getStatus = () => later({ enabled: account.enabled, enabledAt: account.enabledAt })

// Identity check before setup.
// Slower than the rest so the buttons' loading state can be seen.
export const sendIdentityEmail = () => later({ ok: true }, 1200)
export const confirmIdentity = code => later({ ok: code === EMAIL_CODE }, 1200)

// The app code asked for after the password, once two-factor is on
export const verifySignInCode = async code => {
  const step = account.enabled ? await matchStep(account.secret, code, account.usedStep) : null
  if (step !== null) save({ usedStep: step })
  return later({ ok: step !== null })
}

// Signs in with a recovery code instead. Each one works once.
export const useRecoveryCode = code => {
  if (!account.recoveryCodes.includes(code)) return later({ ok: false })
  save({ recoveryCodes: account.recoveryCodes.filter(c => c !== code) })
  return later({ ok: true })
}

export const startSetup = () => {
  pendingSecret = newSecret()
  return later({ qrImage: qrImage(otpauthUri(pendingSecret, PROFILE.email, ISSUER, logoUrl())), manualCode: pendingSecret })
}

// Two-factor turns on here, as soon as the setup code is accepted.
export const verifySetupCode = async code => {
  const step = pendingSecret ? await matchStep(pendingSecret, code) : null
  if (step === null) return later({ ok: false })
  const recoveryCodes = newRecoveryCodes()
  save({ enabled: true, enabledAt: new Date().toISOString(), secret: pendingSecret, usedStep: step, recoveryCodes })
  pendingSecret = null
  return later({ ok: true, recoveryCodes: [...recoveryCodes] })
}

// Takes a current app code, like signing in does
export const disable = async code => {
  const step = account.enabled ? await matchStep(account.secret, code, account.usedStep) : null
  if (step === null) return later({ ok: false })
  save(OFF)
  return later({ ok: true })
}
