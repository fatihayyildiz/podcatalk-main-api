import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';

import { Server, Socket } from 'socket.io';
import { extractConversationId, extractToken } from './utils/socket.utils';
import { AuthGuard } from '@nestjs/passport';
import { UseGuards } from '@nestjs/common';

@WebSocketGateway({ cors: true })
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  @UseGuards(AuthGuard('jwt'))
  async handleDisconnect(socket: Socket) {
    console.log('Socket DISCONNECTED: ', socket.id);

    await socket.leave(extractConversationId(socket));
  }

  @UseGuards(AuthGuard('jwt'))
  async handleConnection(socket: Socket) {
    try {
      console.log('Socket CONNECTION INITIALIZED: ', socket.id);
      const token = extractToken(socket);
      const conversationId = extractConversationId(socket);
      console.log('Conversation ID: ', conversationId);
      console.log('Token: ', token ? 'Found' : 'Not found');

      if (!token) {
        socket._error('Unauthorized');
        socket.disconnect();
        console.log('Unauthorized access. Disconnecting socket ...', socket.id);
        return new Error('Unauthorized');
      }

      if (!conversationId) {
        socket._error('Conversation ID not found');
        socket.disconnect();
        console.log(
          'Conversation ID not found. Disconnecting socket ...',
          socket.id,
        );
        return new Error('Conversation ID not found');
      }

      // Join the conversation room
      await socket.join(conversationId);
      console.log(`Socket connected
        socket_id: ${socket.id},
        user_id: ${conversationId},
        conversation: ${conversationId}`);
    } catch (error) {
      console.error('Error verifying user ...', error);
      socket._error(error);
      socket.disconnect();
      return new Error('Error verifying user!');
    }
  }

  @SubscribeMessage('event')
  @UseGuards(AuthGuard('jwt'))
  handleEvent(socket: Socket, event: any) {
    const conversationId = extractConversationId(socket);

    if (!event) {
      console.log('Event is empty');
      return;
    }

    if (!conversationId) {
      console.log('conversationId ID is empty');
      return;
    }

    console.log(`Event in conversation ${conversationId} ...`, event);

    this.server.to(conversationId).emit('event', {
      ...event,
    });
  }
}
