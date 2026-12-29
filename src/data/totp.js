// Time-based one-time passwords (RFC 6238) with the settings authenticator
// apps assume: SHA-1, 6 digits, a new code every 30 seconds.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
const STEP_SECONDS = 30
// Accepts the code before and after the current one, for slow typing and
// clocks that are slightly off
const DRIFT_STEPS = 1

const toBase32 = bytes => {
  const bits = Array.from(bytes, b => b.toString(2).padStart(8, '0')).join('')
  return bits.match(/.{1,5}/g).map(chunk => ALPHABET[parseInt(chunk.padEnd(5, '0'), 2)]).join('')
}

const fromBase32 = text => {
  const bits = Array.from(text, c => ALPHABET.indexOf(c).toString(2).padStart(5, '0')).join('')
  return new Uint8Array((bits.match(/.{8}/g) ?? []).map(byte => parseInt(byte, 2)))
}

export const newSecret = () => toBase32(crypto.getRandomValues(new Uint8Array(20)))

// What the QR code holds. `image` is a logo link that only some authenticator
// apps read; the rest ignore it.
export const otpauthUri = (secret, account, issuer, image) =>
  `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(account)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}`
  + (image ? `&image=${encodeURIComponent(image)}` : '')

export const codeAt = async (secret, step) => {
  const key = await crypto.subtle.importKey('raw', fromBase32(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
  const counter = new DataView(new ArrayBuffer(8))
  counter.setBigUint64(0, BigInt(step))
  const hmac = new Uint8Array(await crypto.subtle.sign('HMAC', key, counter.buffer))
  const offset = hmac[hmac.length - 1] & 0x0f
  const value = new DataView(hmac.buffer).getUint32(offset) & 0x7fffffff
  return String(value % 1_000_000).padStart(6, '0')
}

// The time step the code belongs to, or null if it doesn't match. Steps up to
// `usedStep` are refused, so a code can't be used twice.
export const matchStep = async (secret, code, usedStep = 0, now = Date.now()) => {
  const current = Math.floor(now / 1000 / STEP_SECONDS)
  for (let step = current - DRIFT_STEPS; step <= current + DRIFT_STEPS; step++) {
    if (step > usedStep && await codeAt(secret, step) === code) return step
  }
  return null
}
