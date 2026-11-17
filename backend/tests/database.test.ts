import { describe, it, expect, beforeEach } from 'vitest'
import { query, resetDatabase } from './helpers/db.ts'

describe('test database', () => {
  beforeEach(async () => {
    await resetDatabase()
  })

  it('is the test database, not the real one', async () => {
    const rows = await query<{ name: string }>('SELECT current_database() AS name')
    expect(rows[0].name.endsWith('_test')).toBe(true)
  })

  it('has the migrations applied', async () => {
    const rows = await query<{ t: string | null }>(
      `SELECT to_regclass('public.venues')::text AS t`,
    )
    expect(rows[0].t).toBe('venues')
  })

  it('has the btree_gist extension needed for double-booking prevention', async () => {
    const rows = await query(`SELECT 1 FROM pg_extension WHERE extname = 'btree_gist'`)
    expect(rows).toHaveLength(1)
  })

  it('starts every test with empty tables', async () => {
    const rows = await query<{ count: string }>('SELECT count(*) FROM venues')
    expect(Number(rows[0].count)).toBe(0)
  })
})