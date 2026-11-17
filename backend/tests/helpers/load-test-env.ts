import path from 'node:path'
import { config } from 'dotenv'

// Loads .env.test and makes sure we are NOT pointing at a real database.
export function loadTestEnv(): void {
  // override: true makes .env.test win over anything already set in your terminal
  config({ path: path.resolve(process.cwd(), '.env.test'), override: true })

  const url = process.env.DATABASE_URL
  if (!url) {
    throw new Error('Tests need DATABASE_URL in backend/.env.test')
  }

  const parsed = new URL(url)
  const dbName = parsed.pathname.replace('/', '')
  const isLocal = ['localhost', '127.0.0.1'].includes(parsed.hostname)

  if (!dbName.endsWith('_test') || !isLocal) {
    throw new Error(
      `Refusing to run tests: database "${dbName}" on "${parsed.hostname}" ` +
        'is not a local database whose name ends with _test.',
    )
  }
}