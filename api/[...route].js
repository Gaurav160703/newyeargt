import { ensureSchema, getPollResults } from './_lib/poll-database.js'
import { getClientHash } from './_lib/admin-auth.js'
import { pollRatings } from '../poll-options.js'

function getRoute(request) {
  const route = request.query?.route
  if (Array.isArray(route)) return route.join('/')
  if (typeof route === 'string') return route.replace(/^\/+/, '')
  return new URL(request.url || '/', 'http://localhost').pathname.replace(/^\/api\/?/, '')
}

async function checkSubmissionLimit(sql, request, response) {
  const clientHash = getClientHash(request)
  const [limit] = await sql`
    INSERT INTO poll_submit_limits (client_hash, window_started_at, request_count)
    VALUES (${clientHash}, NOW(), 1)
    ON CONFLICT (client_hash) DO UPDATE SET
      window_started_at = CASE
        WHEN poll_submit_limits.window_started_at <= NOW() - INTERVAL '1 hour' THEN NOW()
        ELSE poll_submit_limits.window_started_at
      END,
      request_count = CASE
        WHEN poll_submit_limits.window_started_at <= NOW() - INTERVAL '1 hour' THEN 1
        ELSE poll_submit_limits.request_count + 1
      END
    RETURNING request_count, window_started_at
  `

  if (Number(limit.request_count) <= 5) return false

  const resetAt = new Date(limit.window_started_at).getTime() + 60 * 60 * 1000
  response.setHeader('Retry-After', String(Math.max(1, Math.ceil((resetAt - Date.now()) / 1000))))
  response.status(429).json({ error: 'Too many poll submissions. Please try again later.' })
  return true
}

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store')
  const route = getRoute(request)

  if (route !== 'poll/results' && route !== 'poll/submit') {
    return response.status(404).json({ error: 'API route not found.' })
  }

  const expectedMethod = route === 'poll/results' ? 'GET' : 'POST'
  if (request.method !== expectedMethod) {
    response.setHeader('Allow', expectedMethod)
    return response.status(405).json({ error: 'Method not allowed.' })
  }

  try {
    if (route === 'poll/results') {
      const sql = await ensureSchema()
      return response.json(await getPollResults(sql))
    }

    const { rating, message = '', website = '' } = request.body || {}
    if (website) return response.status(400).json({ error: 'Invalid poll submission.' })
    if (!Number.isInteger(rating) || !pollRatings.includes(rating)) {
      return response.status(400).json({ error: 'Please select a star rating.' })
    }
    if (typeof message !== 'string' || !message.trim()) {
      return response.status(400).json({ error: 'Please write a message before submitting.' })
    }
    if (message.length > 500) {
      return response.status(400).json({ error: 'The message must be 500 characters or fewer.' })
    }

    const sql = await ensureSchema()
    if (await checkSubmissionLimit(sql, request, response)) return

    await sql`
      INSERT INTO poll_responses ("option", personal_message, submitted_at)
      VALUES (${String(rating)}, ${message.trim()}, ${new Date().toISOString()})
    `

    return response.status(201).json({
      message: 'Message sent successfully.',
      ...await getPollResults(sql),
    })
  } catch (error) {
    console.error('Poll API request failed:', error)
    return response.status(500).json({ error: 'The request could not be completed.' })
  }
}
