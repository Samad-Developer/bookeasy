import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import { app } from './helpers/app.ts'
import { query, resetDatabase } from './helpers/db.ts'
import { auth, bookSlot, createSlot, createUser, createVenue, idFrom } from './helpers/factories.ts'

async function confirmedBookingsFor(slotId: number): Promise<number> {
  const rows = await query<{ count: string }>(
    `SELECT count(*) FROM bookings WHERE slot_id = $1 AND status = 'confirmed'`,
    [slotId],
  )
  return Number(rows[0].count)
}

describe('bookings', () => {
  let slotId: number
  let customerA: Awaited<ReturnType<typeof createUser>>
  let customerB: Awaited<ReturnType<typeof createUser>>

  // Fresh owner, venue, slot and two customers before every test
  beforeEach(async () => {
    await resetDatabase()
    const owner = await createUser('owner')
    const venueId = await createVenue(owner.token)
    slotId = await createSlot(owner.token, venueId, 7500)
    customerA = await createUser('customer')
    customerB = await createUser('customer')
  })

  it('lets a customer book a free slot at the slot price', async () => {
    const res = await bookSlot(customerA.token, slotId)

    expect(res.status).toBe(201)
    expect(await confirmedBookingsFor(slotId)).toBe(1)

    const rows = await query<{ price_pkr: number }>(
      'SELECT price_pkr FROM bookings WHERE slot_id = $1',
      [slotId],
    )
    expect(rows[0].price_pkr).toBe(7500)
  })

  it('rejects booking a slot that is already booked', async () => {
    await bookSlot(customerA.token, slotId)

    const res = await bookSlot(customerB.token, slotId)

    expect(res.status).toBe(409)
    expect(await confirmedBookingsFor(slotId)).toBe(1)
  })

  it('allows only ONE booking when two customers book at the same moment', async () => {
    // Promise.all fires both requests together, without waiting for the first one
    const [a, b] = await Promise.all([
      bookSlot(customerA.token, slotId),
      bookSlot(customerB.token, slotId),
    ])

    const statuses = [a.status, b.status].sort()
    expect(statuses).toEqual([201, 409]) // one winner, one rejected
    expect(await confirmedBookingsFor(slotId)).toBe(1) // the database agrees
  })

  it('frees the slot again after a booking is cancelled', async () => {
    const first = await bookSlot(customerA.token, slotId)
    const bookingId = idFrom(first.body, 'booking')

    const cancel = await request(app)
      .post(`/bookings/${bookingId}/cancel`)
      .set(auth(customerA.token))
    expect(cancel.status).toBe(200)

    const second = await bookSlot(customerB.token, slotId)
    expect(second.status).toBe(201)
    expect(await confirmedBookingsFor(slotId)).toBe(1)
  })
})