import { hash } from 'argon2'
import { AuthService } from './auth.service.js'

const PASSWORD = 'correct-password'

async function createService({ emailVerified = true } = {}) {
  const user = { id: 'user-id', passwordHash: await hash(PASSWORD), emailVerified }
  const query = {
    addSelect: () => query,
    where: () => query,
    getOne: () => Promise.resolve(user),
  }
  const users = {
    createQueryBuilder: () => query,
    save: vi.fn((input: object) => Promise.resolve({ id: 'user-id', ...input })),
  }
  const emailTokens = { create: vi.fn().mockResolvedValue('email-token') }
  const mail = { sendVerification: vi.fn() }
  const sessions = { createToken: vi.fn().mockResolvedValue('jwt') }

  const dependencies = [users, emailTokens, mail, sessions] as unknown as ConstructorParameters<
    typeof AuthService
  >
  return { service: new AuthService(...dependencies), users, mail, sessions }
}

describe('AuthService', () => {
  it('returns a token for the correct password', async () => {
    const { service } = await createService()
    const input = { login: 'anna', password: PASSWORD, rememberMe: true }

    await expect(service.login(input)).resolves.toEqual({ token: 'jwt' })
  })

  it('rejects a wrong password', async () => {
    const { service, sessions } = await createService()
    const input = { login: 'anna', password: 'wrong-password', rememberMe: false }

    await expect(service.login(input)).rejects.toMatchObject({ code: 'UNAUTHORIZED' })
    expect(sessions.createToken).not.toHaveBeenCalled()
  })

  it('does not let in a user with an unconfirmed email', async () => {
    const { service } = await createService({ emailVerified: false })
    const input = { login: 'anna', password: PASSWORD, rememberMe: false }

    await expect(service.login(input)).rejects.toMatchObject({ code: 'FORBIDDEN' })
  })

  it('stores a hash instead of the password', async () => {
    const { service, users } = await createService()
    await service.register({
      email: 'anna@example.com',
      username: 'anna',
      displayName: 'Anna',
      password: PASSWORD,
    })

    const saved = JSON.stringify(users.save.mock.calls)
    expect(saved).toContain('$argon2id$')
    expect(saved).not.toContain(PASSWORD)
  })
})
