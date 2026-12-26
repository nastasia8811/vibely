import { hash } from 'argon2'
import { In } from 'typeorm'
import type { EntityManager } from 'typeorm'
import dataSource from '../data-source.js'
import { Follow, Message, Post, PostLike, User } from '../entities/index.js'
import { demoFollows, demoMessages, demoPosts, demoUsers } from './demo-data.js'
import type { DemoUsername } from './demo-data.js'

const HOUR = 60 * 60 * 1000

const hoursAgo = (hours: number) => new Date(Date.now() - hours * HOUR)
const toEmail = (username: string) => `${username}@example.com`

async function createUsers(manager: EntityManager, password: string) {
  const passwordHash = await hash(password)
  await manager.delete(User, { email: In(demoUsers.map(user => toEmail(user.username))) })

  const users = await manager.save(
    User,
    demoUsers.map(user => ({
      ...user,
      email: toEmail(user.username),
      passwordHash,
      emailVerified: true,
    }))
  )
  return new Map(users.map(user => [user.username, user.id]))
}

async function seed(manager: EntityManager, password: string) {
  const userIds = await createUsers(manager, password)
  const idOf = (username: DemoUsername) => userIds.get(username)!

  const follows = Object.entries(demoFollows).flatMap(([follower, following]) =>
    following.map(username => ({
      followerId: idOf(follower as DemoUsername),
      followingId: idOf(username),
    }))
  )
  await manager.insert(Follow, follows)

  const posts = await manager.save(
    Post,
    demoPosts.map(({ author, text, imageUrl }, index) => ({
      authorId: idOf(author),
      text,
      imageUrl: imageUrl ?? null,
      createdAt: hoursAgo((demoPosts.length - index) * 3),
    }))
  )

  const likes = demoPosts.flatMap(({ likedBy = [] }, index) =>
    likedBy.map(username => ({ userId: idOf(username), postId: posts[index]!.id }))
  )
  await manager.insert(PostLike, likes)

  const messages = demoMessages.map(({ from, to, text }, index) => ({
    senderId: idOf(from),
    recipientId: idOf(to),
    text,
    createdAt: hoursAgo(demoMessages.length - index),
  }))
  await manager.insert(Message, messages)
}

const password = process.env.SEED_PASSWORD
if (!password) throw new Error('SEED_PASSWORD is not set')

await dataSource.initialize()
try {
  await dataSource.transaction(manager => seed(manager, password))
  console.log(`${demoUsers.length} demo users are ready`)
} finally {
  await dataSource.destroy()
}
