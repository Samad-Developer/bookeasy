import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import { app } from './helpers/app.ts'
import { resetDatabase } from './helpers/db.ts'
import { auth, createUser, createVenue } from './helpers/factories.ts'

describe('validation', () => {
  beforeEach(async () => {
    await resetDatabase()
  })

  it('rejects a sign-up with a short password', async () => {
    const res = await request(app).post('/auth/signup').send({
      name: 'Ali Khan',
      email: 'ali@test.com',
      password: '123',
    })

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  it('rejects a venue with zero capacity', async () => {
    const owner = await createUser('owner')

    const res = await request(app).post('/venues').set(auth(owner.token)).send({
      name: 'Tiny Hall',
      category: 'wedding_hall',
      city: 'Karachi',
      address: 'Clifton Block 5',
      capacity: 0,
    })

    expect(res.status).toBe(400)
  })

  it('rejects a slot time without a timezone', async () => {
    const owner = await createUser('owner')
    const venueId = await createVenue(owner.token)

    const res = await request(app)
      .post(`/venues/${venueId}/slots`)
      .set(auth(owner.token))
      .send({ startsAt: '2027-01-10T10:00:00', endsAt: '2027-01-10T11:00:00', pricePkr: 5000 })

    expect(res.status).toBe(400)
  })
})