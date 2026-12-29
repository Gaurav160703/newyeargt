import {
  createAdminSession,
  getAdminConfig,
  getClientHash,
  setAdminCookie,
  verifyAdminPassword,
} from '../_lib/admin-auth.js'
import { ensureSchema } from '../_lib/poll-database.js'

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store')

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return response.status(405).json({ error: 'Method not allowed.' })
  }

  let config
  try {
    config = getAdminConfig()
  } catch (error) {
    console.error('Admin authentication is not configured:', error.message)
    return response.status(503).json({ error: 'Admin access is not configured.' })
  }

  const body = typeof request.body === 'string'
    ? (() => {
      try {
        return JSON.parse(request.body)
      } catch {
        return null
      }
    })()
    : request.body
  const password = body && typeof body === 'object' ? body.password : null

  if (typeof password !== 'string' || password.length === 0 || password.length > 256) {
    return response.status(400).json({ error: 'Enter the admin password.' })
  }

  try {
    if (!verifyAdminPassword(password, config.password)) {
      const sql = await ensureSchema()
      const clientHash = `admin:${getClientHash(request)}`
      const [attempt] = await sql`
        INSERT INTO poll_submit_limits (client_hash, window_started_at, request_count)
        VALUES (${clientHash}, NOW(), 1)
        ON CONFLICT (client_hash) DO UPDATE SET
          window_started_at = CASE
            WHEN poll_submit_limits.window_started_at <= NOW() - INTERVAL '15 minutes' THEN NOW()
            ELSE poll_submit_limits.window_started_at
          END,
          request_count = CASE
            WHEN poll_submit_limits.window_started_at <= NOW() - INTERVAL '15 minutes' THEN 1
            ELSE poll_submit_limits.request_count + 1
          END
        RETURNING request_count, window_started_at
      `

      if (Number(attempt.request_count) > 10) {
        const resetAt = new Date(attempt.window_started_at).getTime() + 15 * 60 * 1000
        response.setHeader('Retry-After', String(Math.max(1, Math.ceil((resetAt - Date.now()) / 1000))))
        return response.status(429).json({ error: 'Too many login attempts. Please try again later.' })
      }

      return response.status(401).json({ error: 'Incorrect admin password.' })
    }

    setAdminCookie(response, createAdminSession(config.sessionSecret))
    return response.status(200).json({ authenticated: true })
  } catch (error) {
    console.error('Admin login failed:', error)
    return response.status(500).json({ error: 'Admin login could not be completed.' })
  }
}
