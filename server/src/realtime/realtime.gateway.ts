import { SubscribeMessage, WebSocketGateway } from '@nestjs/websockets'
import { Public } from '../auth/decorators.js'

@WebSocketGateway({ transports: ['websocket'] })
export class RealtimeGateway {
  @Public()
  @SubscribeMessage('ping')
  ping() {
    return 'pong'
  }
}
