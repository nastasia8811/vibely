import type { Page, PostView } from '@vibely/shared'
import { createTestApp } from './test-app.js'

describe('Posts', () => {
  let app: Awaited<ReturnType<typeof createTestApp>>

  beforeAll(async () => {
    app = await createTestApp()
  })
  afterAll(() => app.close())

  it('rejects a post longer than 280 characters', async () => {
    const { agent } = await app.createUser('anna')

    await agent
      .post('/posts')
      .send({ text: 'a'.repeat(281) })
      .expect(400)
  })

  it('rejects characters that the database can not store', async () => {
    const { agent } = await app.createUser('anna')

    await agent.post('/posts').send({ text: 'text\u0000' }).expect(400)
    await agent.get('/users/anna%00').expect(400)
  })

  it('shows posts of followed users in the feed', async () => {
    const anna = await app.createUser('anna')
    const boris = await app.createUser('boris')
    await boris.agent.post('/posts').send({ text: 'Hello from Boris' }).expect(201)

    const before = await anna.agent.get('/posts/feed').expect(200)
    await anna.agent.put(`/users/${boris.username}/follow`).expect(204)
    const after = await anna.agent.get('/posts/feed').expect(200)

    expect((before.body as Page<PostView>).items).toHaveLength(0)
    expect((after.body as Page<PostView>).items).toMatchObject([{ text: 'Hello from Boris' }])
  })

  it('counts a repeated like once and adds the post to favorites', async () => {
    const { agent } = await app.createUser('anna')
    const { body: post } = await agent.post('/posts').send({ text: 'Like me' }).expect(201)
    const { id } = post as PostView

    await agent.put(`/posts/${id}/like`).expect(204)
    await agent.put(`/posts/${id}/like`).expect(204)
    const { body } = await agent.get('/posts/favorites').expect(200)

    expect((body as Page<PostView>).items).toMatchObject([{ id, likesCount: 1, isLiked: true }])
  })

  it('does not let a user delete the post of another user', async () => {
    const anna = await app.createUser('anna')
    const boris = await app.createUser('boris')
    const { body: post } = await anna.agent.post('/posts').send({ text: 'Mine' }).expect(201)

    await boris.agent.delete(`/posts/${(post as PostView).id}`).expect(403)
  })
})
