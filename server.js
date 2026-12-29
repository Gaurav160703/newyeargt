import express from 'express'
import { rateLimit } from 'express-rate-limit'
import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { pollRatings } from './poll-options.js'

const app = express()
const port = Number(process.env.PORT) || 3001
const dataDirectory = path.resolve(process.env.POLL_DATA_DIRECTORY || 'server-data')
const databasePath = path.join(dataDirectory, 'poll.sqlite')

mkdirSync(dataDirectory, { recursive: true })
const database = new Database(databasePath)
database.pragma('busy_timeout = 5000')
const hasLegacyTable = Boolean(database.prepare(
  "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'poll_response'",
).get())

database.exec(`
  CREATE TABLE IF NOT EXISTS poll_responses (
    response_id INTEGER PRIMARY KEY AUTOINCREMENT,
    option TEXT NOT NULL,
    personal_message TEXT NOT NULL DEFAULT '',
    submitted_at TEXT NOT NULL
  )
`)

if (hasLegacyTable) {
  const legacyResponses = database.prepare(
    'SELECT option, personal_message, submitted_at FROM poll_response ORDER BY submitted_at',
  ).all()
  const migrateResponses = database.transaction((rows) => {
    const insertLegacy = database.prepare(`
      INSERT INTO poll_responses (option, personal_message, submitted_at)
      VALUES (?, ?, ?)
    `)
    rows.forEach((row) => insertLegacy.run(row.option, row.personal_message, row.submitted_at))
    database.exec('DROP TABLE poll_response')
  })
  migrateResponses(legacyResponses)
}

const getResponse = database.prepare('SELECT option, COUNT(*) AS count FROM poll_responses GROUP BY option')
const getSavedOption = database.prepare(
  'SELECT option FROM poll_responses ORDER BY response_id DESC LIMIT 1',
)
const saveResponse = database.prepare(`
  INSERT INTO poll_responses (option, personal_message, submitted_at)
  VALUES (?, ?, ?)
`)

app.disable('x-powered-by')
app.use(express.json({ limit: '4kb' }))

app.use('/api/poll/submit', rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
}))

function getResults() {
  const counts = Object.fromEntries(pollRatings.map((rating) => [String(rating), 0]))
  getResponse.all().forEach(({ option, count }) => {
    if (Object.hasOwn(counts, option)) counts[option] = count
  })

  const total = Object.values(counts).reduce((sum, count) => sum + count, 0)
  const percentages = Object.fromEntries(
    Object.entries(counts).map(([option, count]) => [
      option,
      total === 0 ? null : Math.round((count / total) * 100),
    ]),
  )

  return {
    counts,
    percentages,
    totalResponses: total,
    savedOption: getSavedOption.get()?.option || null,
  }
}

app.get('/api/poll/results', (_request, response, next) => {
  try {
    response.set('Cache-Control', 'no-store')
    response.json(getResults())
  } catch (error) {
    next(error)
  }
})

app.post('/api/poll/submit', (request, response, next) => {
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

  try {
    saveResponse.run(String(rating), message.trim(), new Date().toISOString())
    return response.status(201).json({
      message: 'Message sent successfully.',
      ...getResults(),
    })
  } catch (error) {
    return next(error)
  }
})

app.use('/api', (_request, response) => {
  response.status(404).json({ error: 'API route not found.' })
})

app.use(express.static(path.resolve('dist')))

app.use((error, _request, response, _next) => {
  console.error('Request failed:', error)
  response.status(500).json({ error: 'The request could not be completed.' })
})

app.listen(port, '0.0.0.0', () => {
  console.log(`Poll backend listening on port ${port}`)
  console.log(`Poll responses are stored in ${databasePath}`)
})
