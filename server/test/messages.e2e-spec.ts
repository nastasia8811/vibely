import type { ConversationView, MessageView, Page } from '@vibely/shared'
import { createTestApp } from './test-app.js'

describe('Messages', () => {
  let app: Awaited<ReturnType<typeof createTestApp>>

  beforeAll(async () => {
    app = await createTestApp()
  })
  afterAll(() => app.close())

  it('delivers a message only to its recipient', async () => {
    const anna = await app.createUser('anna')
    const boris = await app.createUser('boris')
    const vira = await app.createUser('vira')
    await anna.agent.post(`/messages/${boris.username}`).send({ text: 'Secret' }).expect(201)

    const forBoris = await boris.agent.get(`/messages/${anna.username}`).expect(200)
    const forVira = await vira.agent.get(`/messages/${anna.username}`).expect(200)

    expect((forBoris.body as Page<MessageView>).items).toMatchObject([{ text: 'Secret' }])
    expect((forVira.body as Page<MessageView>).items).toHaveLength(0)
  })

  it('counts unread messages until the conversation is read', async () => {
    const anna = await app.createUser('anna')
    const boris = await app.createUser('boris')
    await anna.agent.post(`/messages/${boris.username}`).send({ text: 'First' }).expect(201)
    await anna.agent.post(`/messages/${boris.username}`).send({ text: 'Second' }).expect(201)

    const before = await boris.agent.get('/messages').expect(200)
    await boris.agent.post(`/messages/${anna.username}/read`).expect(204)
    const after = await boris.agent.get('/messages').expect(200)

    expect(before.body as ConversationView[]).toMatchObject([
      { unreadCount: 2, lastMessage: { text: 'Second' } },
    ])
    expect(after.body as ConversationView[]).toMatchObject([{ unreadCount: 0 }])
  })
})
