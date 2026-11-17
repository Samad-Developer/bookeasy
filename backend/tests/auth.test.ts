import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import { app } from './helpers/app.ts'
import { resetDatabase } from './helpers/db.ts'
import { auth, createUser } from './helpers/factories.ts'

describe('auth', () => {
  beforeEach(async () => {
    await resetDatabase()
  })

  it('signs up a customer, returns a token and sets the refresh cookie', async () => {
    const res = await request(app).post('/auth/signup').send({
      name: 'Ali Khan',
      email: 'ALI@Test.com',
      password: 'password123',
    })

    expect(res.status).toBe(201)
    expect(res.body.data.user.email).toBe('ali@test.com') // stored lowercase
    expect(res.body.data.user.role).toBe('customer') // default role
    expect(typeof res.body.data.accessToken).toBe('string')
    expect(String(res.headers['set-cookie'])).toContain('refresh_token=')
    expect(String(res.headers['set-cookie'])).toContain('HttpOnly')
    expect(JSON.stringify(res.body)).not.toContain('password') // no password or hash leaks
  })

  it('rejects a duplicate email, even with different letter case', async () => {
    const body = { name: 'Ali Khan', email: 'ali@test.com', password: 'password123' }
    await request(app).post('/auth/signup').send(body)

    const res = await request(app)
      .post('/auth/signup')
      .send({ ...body, email: 'ALI@test.com' })

    expect(res.status).toBe(409)
  })

  it('does not allow signing up as admin', async () => {
    const res = await request(app).post('/auth/signup').send({
      name: 'Sneaky User',
      email: 'sneaky@test.com',
      password: 'password123',
      role: 'admin',
    })

    expect(res.status).toBe(400)
  })

  it('logs in with the right password and rejects a wrong one', async () => {
    const user = await createUser()

    const ok = await request(app)
      .post('/auth/login')
      .send({ email: user.email, password: user.password })
    expect(ok.status).toBe(200)
    expect(typeof ok.body.data.accessToken).toBe('string')

    const wrong = await request(app)
      .post('/auth/login')
      .send({ email: user.email, password: 'wrong-password' })
    expect(wrong.status).toBe(401)

    // Same answer for an email that does not exist, so attackers can't find real emails
    const unknown = await request(app)
      .post('/auth/login')
      .send({ email: 'nobody@test.com', password: 'wrong-password' })
    expect(unknown.status).toBe(401)
    expect(unknown.body.message).toBe(wrong.body.message)
  })

  it('GET /auth/me works with a token and fails without one', async () => {
    const user = await createUser()

    const withToken = await request(app).get('/auth/me').set(auth(user.token))
    expect(withToken.status).toBe(200)
    expect(withToken.body.data.user.email).toBe(user.email)

    const withoutToken = await request(app).get('/auth/me')
    expect(withoutToken.status).toBe(401)
  })
})