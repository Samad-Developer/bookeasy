import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import { app } from './helpers/app.ts'
import { resetDatabase } from './helpers/db.ts'

describe('basic API', () => {
  beforeEach(async () => {
    await resetDatabase()
  })

  it('GET /health says the API and database are up', async () => {
    const res = await request(app).get('/health')

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data).toEqual({ db: 'up' })
  })

  it('GET /venues returns an empty list on a fresh database', async () => {
    const res = await request(app).get('/venues')

    expect(res.status).toBe(200)
    expect(res.body.data).toEqual([])
    expect(res.body.meta.pagination.total).toBe(0)
  })

  it('returns 404 with the standard error shape for an unknown route', async () => {
    const res = await request(app).get('/this-route-does-not-exist')

    expect(res.status).toBe(404)
    expect(res.body.success).toBe(false)
    expect(res.body.error.code).toBe('NOT_FOUND')
  })
})