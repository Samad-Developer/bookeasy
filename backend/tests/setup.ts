import { afterAll } from 'vitest'
import { loadTestEnv } from './helpers/load-test-env.ts'
import { closeDb } from './helpers/db.ts'

// Runs before each test file, before your app code is imported
loadTestEnv()

afterAll(async () => {
  await closeDb()
})