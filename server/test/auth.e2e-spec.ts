import request from 'supertest'
import { createTestApp, PASSWORD } from './test-app.js'

describe('Auth', () => {
  const logs: unknown[] = []
  const saveLog = (...args: unknown[]) => logs.push(args)
  let app: Awaited<ReturnType<typeof createTestApp>>

  beforeAll(async () => {
    app = await createTestApp({ log: saveLog, error: saveLog, warn: saveLog })
  })
  afterAll(() => app.close())

  it('rejects requests without a token', async () => {
    await request(app.server).get('/posts/feed').expect(401)
    await request(app.server).get('/messages').expect(401)
  })

  it('rejects invalid registration data', () => {
    return request(app.server)
      .post('/auth/register')
      .send({ email: 'not-an-email', username: 'a', displayName: '', password: '123' })
      .expect(400)
  })

  it('returns the current user without the password hash', async () => {
    const { username, agent } = await app.createUser('anna')
    const { body } = await agent.get('/auth/me').expect(200)

    expect(body).toMatchObject({ username })
    expect(JSON.stringify(body)).not.toContain('argon2')
  })

  it('stops accepting the token after logout', async () => {
    const { agent } = await app.createUser('anna')

    await agent.post('/auth/logout').expect(204)
    await agent.get('/auth/me').expect(401)
  })

  it('never writes passwords to logs', async () => {
    const { username } = await app.createUser('anna')
    await request(app.server)
      .post('/auth/login')
      .send({ login: username, password: PASSWORD })
      .expect(200)
    const text = JSON.stringify(logs)

    expect(text).toContain('/auth/login')
    expect(text).not.toContain(PASSWORD)
  })
})
