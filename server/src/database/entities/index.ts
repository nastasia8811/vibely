import { EmailToken } from './email-token.entity.js'
import { Follow } from './follow.entity.js'
import { Message } from './message.entity.js'
import { PostLike } from './post-like.entity.js'
import { Post } from './post.entity.js'
import { User } from './user.entity.js'

export { EmailToken, Follow, Message, Post, PostLike, User }
export const entities = [User, Post, PostLike, Follow, Message, EmailToken]
