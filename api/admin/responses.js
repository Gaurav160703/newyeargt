import { getAdminConfig, hasAdminSession } from '../_lib/admin-auth.js'
import { ensureSchema } from '../_lib/poll-database.js'

const pageSize = 100

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store')

  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    return response.status(405).json({ error: 'Method not allowed.' })
  }

  let config
  try {
    config = getAdminConfig()
  } catch (error) {
    console.error('Admin authentication is not configured:', error.message)
    return response.status(503).json({ error: 'Admin access is not configured.' })
  }

  if (!hasAdminSession(request, config.sessionSecret)) {
    return response.status(401).json({ error: 'Admin login required.' })
  }

  const rawCursor = request.query?.cursor
  const cursor = typeof rawCursor === 'string' ? rawCursor : null
  if (cursor !== null && !/^\d+$/.test(cursor)) {
    return response.status(400).json({ error: 'Invalid response cursor.' })
  }

  try {
    const sql = await ensureSchema()
    const rows = cursor === null
      ? await sql`
        SELECT response_id, "option", personal_message, submitted_at
        FROM poll_responses
        ORDER BY response_id DESC
        LIMIT ${pageSize + 1}
      `
      : await sql`
        SELECT response_id, "option", personal_message, submitted_at
        FROM poll_responses
        WHERE response_id < ${cursor}::bigint
        ORDER BY response_id DESC
        LIMIT ${pageSize + 1}
      `
    const hasMore = rows.length > pageSize
    const responses = rows.slice(0, pageSize).map((row) => ({
      responseId: String(row.response_id),
      rating: String(row.option),
      isLegacyOption: !/^[1-5]$/.test(String(row.option)),
      message: row.personal_message,
      submittedAt: new Date(row.submitted_at).toISOString(),
    }))

    return response.status(200).json({
      responses,
      nextCursor: hasMore ? responses[responses.length - 1].responseId : null,
    })
  } catch (error) {
    console.error('Admin response listing failed:', error)
    return response.status(500).json({ error: 'Poll responses could not be loaded.' })
  }
}
