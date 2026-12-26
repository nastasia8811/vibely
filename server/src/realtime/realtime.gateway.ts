import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets'
import type { OnGatewayConnection, OnGatewayInit } from '@nestjs/websockets'
import { createAdapter } from '@socket.io/redis-adapter'
import type { ServerEvents } from '@vibely/shared'
import type { DefaultEventsMap, Server, Socket } from 'socket.io'
import { SessionsService } from '../auth/sessions.service.js'
import { RedisService } from '../redis/redis.service.js'

interface SocketData {
  userId: string
}

type AppServer = Server<DefaultEventsMap, ServerEvents, DefaultEventsMap, SocketData>
type AppSocket = Socket<DefaultEventsMap, ServerEvents, DefaultEventsMap, SocketData>

const toRoom = (userId: string) => `user:${userId}`

@WebSocketGateway({ transports: ['websocket'] })
export class RealtimeGateway implements OnGatewayInit, OnGatewayConnection {
  @WebSocketServer() private readonly server!: AppServer

  constructor(
    private readonly sessions: SessionsService,
    private readonly redis: RedisService
  ) {}

  afterInit(server: AppServer) {
    server.adapter(createAdapter(this.redis, this.redis.createSubscriber()))
    server.use((socket, next) => {
      this.authenticate(socket).then(() => next(), next)
    })
  }

  async handleConnection(socket: AppSocket) {
    await socket.join(toRoom(socket.data.userId))
  }

  send<Event extends keyof ServerEvents>(
    userIds: string[],
    event: Event,
    ...args: Parameters<ServerEvents[Event]>
  ) {
    this.server.to(userIds.map(toRoom)).emit(event, ...args)
  }

  private async authenticate(socket: AppSocket) {
    const session = await this.sessions.findByToken(String(socket.handshake.auth.token))
    if (!session) throw new Error('Log in first')
    socket.data.userId = session.user.id
  }
}
