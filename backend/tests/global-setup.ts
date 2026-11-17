import { execSync } from 'node:child_process'
import { loadTestEnv } from './helpers/load-test-env.ts'

// Runs ONCE before the whole test run.
export default function setup(): void {
  loadTestEnv()

  // Same command you use normally, but pointed at the test database
  execSync('pnpm migrate up', {
    stdio: 'inherit',
    env: { ...process.env },
  })
}