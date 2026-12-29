import {
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },
  namespace: '/kds',
})
export class KdsGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() wss: Server;

  private readonly logger = new Logger(KdsGateway.name);

  afterInit(server: Server) {
    this.logger.log('KDS Socket.io gateway initialized');
  }

  handleConnection(client: Socket) {
    this.logger.log(`KDS client connected: ${client.id}`);
    client.join('kitchen');
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`KDS client disconnected: ${client.id}`);
  }

  emitOrderUpdate(order: any) {
    this.wss.to('kitchen').emit('order:update', order);
  }

  emitOrderCreated(order: any) {
    this.wss.to('kitchen').emit('order:created', order);
  }

  emitOrderStatusChanged(orderId: string, status: string) {
    this.wss.to('kitchen').emit('order:status_changed', { orderId, status });
  }
}
