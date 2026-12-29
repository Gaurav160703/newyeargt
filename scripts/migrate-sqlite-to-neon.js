import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'
import { ensureSchema } from '../api/_lib/poll-database.js'

const databasePath = path.resolve(process.env.POLL_DATA_DIRECTORY || 'server-data', 'poll.sqlite')
const applyChanges = process.argv.includes('--apply')

if (!existsSync(databasePath)) {
  throw new Error(`Local SQLite database was not found at ${databasePath}.`)
}

const sqlite = new Database(databasePath, { readonly: true, fileMustExist: true })
let rows

try {
  const tables = sqlite.prepare(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('poll_responses', 'poll_response')",
  ).all().map(({ name }) => name)
  const table = tables.includes('poll_responses') ? 'poll_responses' : 'poll_response'

  if (!tables.includes(table)) throw new Error('No local poll response table was found.')

  const hasPersonalMessage = Boolean(sqlite.prepare(
    `SELECT 1 FROM pragma_table_info('${table}') WHERE name = 'personal_message'`,
  ).get())
  rows = sqlite.prepare(`
    SELECT rowid AS source_response_id, "option",
      ${hasPersonalMessage ? 'personal_message' : "'' AS personal_message"},
      submitted_at
    FROM "${table}"
    ORDER BY rowid
  `).all()
} finally {
  sqlite.close()
}

const sourceId = createHash('sha256').update(databasePath.toLowerCase()).digest('hex')
const records = rows.map((row) => {
  const rating = typeof row.option === 'string' ? row.option : String(row.option ?? '')
  const submittedAt = new Date(row.submitted_at)

  if (!rating.trim()) {
    throw new Error(`Local response ${row.source_response_id} has an empty rating option.`)
  }
  if (Number.isNaN(submittedAt.getTime())) {
    throw new Error(`Local response ${row.source_response_id} has an invalid timestamp.`)
  }

  return {
    rating: String(rating),
    message: typeof row.personal_message === 'string' ? row.personal_message.trim() : '',
    submittedAt: submittedAt.toISOString(),
    migrationKey: `sqlite:${sourceId}:${row.source_response_id}`,
  }
})

if (!applyChanges) {
  console.log(`Dry run: ${records.length} local SQLite responses are valid for Neon import.`)
  console.log('The SQLite database was opened read-only and no data was changed.')
  console.log('Pass --apply to import these rows. Existing matching Neon rows are skipped.')
  process.exit(0)
}

const sql = await ensureSchema()
let inserted = 0
let skipped = 0

for (const record of records) {
  const existing = await sql`
    SELECT response_id
    FROM poll_responses
    WHERE migration_key = ${record.migrationKey}
    LIMIT 1
  `

  if (existing.length > 0) {
    skipped += 1
    continue
  }

  const result = await sql`
    INSERT INTO poll_responses ("option", personal_message, submitted_at, migration_key)
    VALUES (${record.rating}, ${record.message}, ${record.submittedAt}, ${record.migrationKey})
    ON CONFLICT (migration_key) DO NOTHING
    RETURNING response_id
  `

  if (result.length > 0) inserted += 1
  else skipped += 1
}

console.log(`SQLite import complete: ${inserted} imported, ${skipped} matching/already-imported rows skipped.`)
console.log('The source SQLite database was not modified or deleted.')
