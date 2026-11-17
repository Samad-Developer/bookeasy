import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import { app } from './helpers/app.ts'
import { resetDatabase } from './helpers/db.ts'
import { auth, bookSlot, createSlot, createUser, createVenue } from './helpers/factories.ts'

const venueBody = {
  name: 'Some Hall',
  category: 'wedding_hall',
  city: 'Lahore',
  address: 'Main Boulevard 12',
  capacity: 100,
}

describe('permissions', () => {
  beforeEach(async () => {
    await resetDatabase()
  })

  it('rejects creating a venue without logging in', async () => {
    const res = await request(app).post('/venues').send(venueBody)
    expect(res.status).toBe(401)
  })

  it('does not let a customer create a venue', async () => {
    const customer = await createUser('customer')

    const res = await request(app).post('/venues').set(auth(customer.token)).send(venueBody)

    expect(res.status).toBe(403)
  })

  it("does not let an owner edit another owner's venue", async () => {
    const ownerA = await createUser('owner')
    const ownerB = await createUser('owner')
    const venueId = await createVenue(ownerA.token)

    const res = await request(app)
      .patch(`/venues/${venueId}`)
      .set(auth(ownerB.token))
      .send({ name: 'Hacked Name' })

    expect(res.status).toBe(403)

    // And the name really did not change
    const check = await request(app).get(`/venues/${venueId}`)
    expect(JSON.stringify(check.body)).not.toContain('Hacked Name')
  })

  it('does not let an owner book a slot (only customers can book)', async () => {
    const owner = await createUser('owner')
    const venueId = await createVenue(owner.token)
    const slotId = await createSlot(owner.token, venueId)

    const res = await bookSlot(owner.token, slotId)

    expect(res.status).toBe(403)
  })
})