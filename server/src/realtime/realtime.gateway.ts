import { SubscribeMessage, WebSocketGateway } from '@nestjs/websockets'

@WebSocketGateway({ transports: ['websocket'] })
export class RealtimeGateway {
  @SubscribeMessage('ping')
  ping() {
    return 'pong'
  }
}
