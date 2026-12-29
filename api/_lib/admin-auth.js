import { createHmac, createHash, timingSafeEqual } from 'node:crypto'

export const adminCookieName = 'tasvee_admin_session'
export const adminSessionSeconds = 8 * 60 * 60

export function getAdminConfig() {
  const password = process.env.ADMIN_PASSWORD
  const sessionSecret = process.env.ADMIN_SESSION_SECRET

  if (!password || password.length < 12) {
    throw new Error('ADMIN_PASSWORD must be configured with at least 12 characters.')
  }
  if (!sessionSecret || Buffer.byteLength(sessionSecret) < 32) {
    throw new Error('ADMIN_SESSION_SECRET must be configured with at least 32 bytes.')
  }

  return { password, sessionSecret }
}

function constantTimeEqual(left, right) {
  const leftHash = createHash('sha256').update(left).digest()
  const rightHash = createHash('sha256').update(right).digest()
  return timingSafeEqual(leftHash, rightHash)
}

export function verifyAdminPassword(candidate, expected) {
  return typeof candidate === 'string' && constantTimeEqual(candidate, expected)
}

function signExpiry(expiry, secret) {
  return createHmac('sha256', secret).update(String(expiry)).digest('base64url')
}

export function createAdminSession(sessionSecret, now = Date.now()) {
  const expiry = Math.floor(now / 1000) + adminSessionSeconds
  return `${expiry}.${signExpiry(expiry, sessionSecret)}`
}

export function verifyAdminSession(token, sessionSecret, now = Date.now()) {
  if (typeof token !== 'string') return false
  const [expiryText, signature, extra] = token.split('.')
  const expiry = Number(expiryText)

  if (extra !== undefined || !Number.isSafeInteger(expiry) || expiry <= Math.floor(now / 1000)) {
    return false
  }

  return typeof signature === 'string' && constantTimeEqual(
    signature,
    signExpiry(expiry, sessionSecret),
  )
}

export function hasAdminSession(request, sessionSecret) {
  const cookieHeader = request.headers?.cookie || ''
  const encodedValue = cookieHeader.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${adminCookieName}=`))
    ?.slice(adminCookieName.length + 1)

  if (!encodedValue) return false

  try {
    return verifyAdminSession(decodeURIComponent(encodedValue), sessionSecret)
  } catch {
    return false
  }
}

export function getClientHash(request) {
  const forwardedFor = request.headers?.['x-forwarded-for']
  const forwardedIp = Array.isArray(forwardedFor)
    ? forwardedFor[0]?.split(',')[0].trim()
    : forwardedFor?.split(',')[0].trim()
  const clientIp = forwardedIp
    || request.headers?.['x-real-ip']
    || request.ip
    || request.socket?.remoteAddress

  if (!clientIp) throw new Error('Client IP address is unavailable for rate limiting.')
  return createHash('sha256').update(clientIp).digest('hex')
}

export function setAdminCookie(response, token) {
  response.setHeader(
    'Set-Cookie',
    `${adminCookieName}=${encodeURIComponent(token)}; Path=/api/admin; Max-Age=${adminSessionSeconds}; HttpOnly; Secure; SameSite=Strict`,
  )
}

export function clearAdminCookie(response) {
  response.setHeader(
    'Set-Cookie',
    `${adminCookieName}=; Path=/api/admin; Max-Age=0; HttpOnly; Secure; SameSite=Strict`,
  )
}
