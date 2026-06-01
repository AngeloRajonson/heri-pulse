import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' }, namespace: 'wallboard' })
export class WallboardGateway {
  @WebSocketServer() server!: Server;

  publishKpis(payload: Record<string, unknown>) {
    this.server.emit('kpi:update', payload);
  }
}
