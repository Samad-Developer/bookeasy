import request from 'supertest'
import { app } from './app.ts'

type Role = 'customer' | 'owner'

let counter = 0

// The header every protected route needs
export function auth(token: string) {
  return { Authorization: `Bearer ${token}` }
}

// Some responses put the item in data, others in data.venue / data.slot / data.booking.
// This reads the id from either shape.
function idFrom(body: any, key: string): number {
  const data = body.data
  return (data?.[key] ?? data).id
}

// Signs up a new user with a unique email and returns their id and token
export async function createUser(role: Role = 'customer') {
  counter += 1
  const email = `user${counter}-${Date.now()}@test.com`
  const password = 'password123'

  const res = await request(app)
    .post('/auth/signup')
    .send({ name: 'Test User', email, password, role })

  if (res.status !== 201) {
    throw new Error(`createUser failed: ${res.status} ${JSON.stringify(res.body)}`)
  }

  return {
    id: res.body.data.user.id as number,
    email,
    password,
    token: res.body.data.accessToken as string,
  }
}

// Creates a venue as the given owner and returns its id
export async function createVenue(ownerToken: string) {
  const res = await request(app)
    .post('/venues')
    .set(auth(ownerToken))
    .send({
      name: 'Test Hall',
      category: 'wedding_hall',
      city: 'Islamabad',
      address: 'Street 1, Blue Area',
      capacity: 200,
    })

  if (res.status !== 201) {
    throw new Error(`createVenue failed: ${res.status} ${JSON.stringify(res.body)}`)
  }
  return idFrom(res.body, 'venue')
}

// Creates a 1-hour slot a few days in the future and returns its id
export async function createSlot(ownerToken: string, venueId: number, pricePkr = 5000) {
  const start = new Date()
  start.setUTCDate(start.getUTCDate() + 3)
  start.setUTCHours(10, 0, 0, 0)
  const end = new Date(start.getTime() + 60 * 60 * 1000)

  const res = await request(app)
    .post(`/venues/${venueId}/slots`)
    .set(auth(ownerToken))
    .send({ startsAt: start.toISOString(), endsAt: end.toISOString(), pricePkr })

  if (res.status !== 201) {
    throw new Error(`createSlot failed: ${res.status} ${JSON.stringify(res.body)}`)
  }
  return idFrom(res.body, 'slot')
}

// Books a slot. Returns the full response, because tests check the status themselves.
export function bookSlot(customerToken: string, slotId: number) {
  return request(app).post('/bookings').set(auth(customerToken)).send({ slotId })
}

export { idFrom }