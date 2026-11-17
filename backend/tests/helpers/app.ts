import type { Express } from 'express'
import * as appModule from '../../src/app.ts'

// Works whether app.ts uses `export const app` or `export default app`
const mod = appModule as unknown as { app?: Express; default?: Express }
const resolved = mod.app ?? mod.default

if (!resolved) {
  throw new Error('Could not find the Express app. Export it from src/app.ts')
}

export const app: Express = resolved