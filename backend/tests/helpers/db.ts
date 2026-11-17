import { Pool, type QueryResultRow } from 'pg'

let pool: Pool | null = null

function getPool(): Pool {
  if (!pool) {
    pool = new Pool({ connectionString: process.env.DATABASE_URL })
  }
  return pool
}

// Run any SQL against the test database
export async function query<T extends QueryResultRow = QueryResultRow>(
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  const result = await getPool().query<T>(sql, params)
  return result.rows
}

// Empty every table (but keep the migrations table) and reset ids.
// Call this in beforeEach so every test starts from a clean slate.
export async function resetDatabase(): Promise<void> {
  const tables = await query<{ tablename: string }>(
    `SELECT tablename FROM pg_tables
     WHERE schemaname = 'public' AND tablename NOT LIKE '%migrations%'`,
  )
  if (tables.length === 0) return

  const names = tables.map((t) => `"${t.tablename.replace(/"/g, '""')}"`).join(', ')
  await query(`TRUNCATE TABLE ${names} RESTART IDENTITY CASCADE`)
}

export async function closeDb(): Promise<void> {
  if (pool) {
    await pool.end()
    pool = null
  }
}