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
const OFF = { enabled: false, enabledAt: null, secret: null, usedStep: 0, recoveryCodes: [], trustedUntil: null }
export const TRUST_DAYS = 30

// Keeps only what each kind of code can hold, so pasted spaces and missing
// dashes are fine
export const formatAppCode = text => text.replace(/\D/g, '').slice(0, 6)
export const formatRecoveryCode = text => (text.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12).match(/.{1,4}/g) ?? []).join('-')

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

// The status as last saved on this device, with no wait, so screens can draw
// it on first paint. With a real API this would be the cached last response.
export const peekStatus = () => ({
  enabled: account.enabled,
  enabledAt: account.enabledAt,
  recoveryCodesLeft: account.recoveryCodes.length,
  trustedUntil: account.trustedUntil > Date.now() ? account.trustedUntil : null,
})
export const getStatus = () => later(peekStatus())

// "Trust this device": sign-in skips the code until this runs out. A real
// service would set a secure cookie on the device instead.
export const trustDevice = () => {
  save({ trustedUntil: Date.now() + TRUST_DAYS * 24 * 60 * 60 * 1000 })
  return later({ ok: true })
}
export const forgetDevice = () => {
  save({ trustedUntil: null })
  return later({ ok: true })
}

// Identity check before setup.
// Slower than the rest so the buttons' loading state can be seen.
export const sendIdentityEmail = () => later({ ok: true }, 1200)
export const confirmIdentity = code => later({ ok: code === EMAIL_CODE }, 1200)

// Checks a current app code and marks it used
const spendAppCode = async code => {
  const step = account.enabled ? await matchStep(account.secret, code, account.usedStep) : null
  if (step !== null) save({ usedStep: step })
  return step !== null
}

// Each recovery code works once
const spendRecoveryCode = code => {
  if (!account.recoveryCodes.includes(code)) return false
  save({ recoveryCodes: account.recoveryCodes.filter(c => c !== code) })
  return true
}

// The app code asked for after the password, once two-factor is on
export const verifySignInCode = async code => later({ ok: await spendAppCode(code) })
export const useRecoveryCode = code => later({ ok: spendRecoveryCode(code) })

// Proof of ownership before changing the app or turning two-factor off. A
// recovery code counts, so a lost phone doesn't lock the settings.
export const confirmOwner = async code => later({ ok: await spendAppCode(code) || spendRecoveryCode(code) })

// Replaces the whole set, so the old codes stop working
export const regenerateRecoveryCodes = async code => {
  if (!await spendAppCode(code)) return later({ ok: false })
  const recoveryCodes = newRecoveryCodes()
  save({ recoveryCodes })
  return later({ ok: true, recoveryCodes: [...recoveryCodes] })
}

export const startSetup = () => {
  pendingSecret = newSecret()
  const uri = otpauthUri(pendingSecret, PROFILE.email, ISSUER, logoUrl())
  return later({ uri, qrImage: qrImage(uri), manualCode: pendingSecret })
}

// Two-factor turns on here, as soon as the setup code is accepted. When
// changing apps, the old one keeps working until this point.
export const verifySetupCode = async code => {
  const step = pendingSecret ? await matchStep(pendingSecret, code) : null
  if (step === null) return later({ ok: false })
  const recoveryCodes = newRecoveryCodes()
  save({ enabled: true, enabledAt: new Date().toISOString(), secret: pendingSecret, usedStep: step, recoveryCodes, trustedUntil: null })
  pendingSecret = null
  return later({ ok: true, recoveryCodes: [...recoveryCodes] })
}

export const disable = async code => {
  const { ok } = await confirmOwner(code)
  if (ok) save(OFF)
  return { ok }
}
