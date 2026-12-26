import type { MessageView } from './messages.js'
import type { PostView } from './posts.js'

export interface ServerEvents {
  'post:new': (post: PostView) => void
  'message:new': (message: MessageView) => void
}
