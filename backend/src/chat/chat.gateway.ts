import {
  ConnectedSocket,
  MessageBody,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';

@WebSocketGateway({ cors: { origin: '*' } })
export class ChatGateway implements OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly socketToUser = new Map<string, string>();
  private readonly onlineUsers = new Set<string>();

  constructor(private readonly chatService: ChatService) {}

  handleDisconnect(client: Socket) {
    const userId = this.socketToUser.get(client.id);
    if (userId) {
      this.socketToUser.delete(client.id);
      this.onlineUsers.delete(userId);
      this.server.emit('onlineUsers', Array.from(this.onlineUsers));
    }
  }

  @SubscribeMessage('registerUser')
  handleRegister(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { userId: string },
  ) {
    this.socketToUser.set(client.id, payload.userId);
    this.onlineUsers.add(payload.userId);
    this.server.emit('onlineUsers', Array.from(this.onlineUsers));
  }

  @SubscribeMessage('joinConversation')
  handleJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { conversationId: string },
  ) {
    client.join(payload.conversationId);
    return { joined: payload.conversationId };
  }

  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { conversationId: string; userId: string },
  ) {
    client.to(payload.conversationId).emit('userTyping', payload);
  }

  @SubscribeMessage('stopTyping')
  handleStopTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { conversationId: string; userId: string },
  ) {
    client.to(payload.conversationId).emit('userStopTyping', payload);
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(
    @MessageBody()
    payload: {
      userId: string;
      conversationId: string;
      content: string;
      imageUrl?: string;
      replyToText?: string;
    },
  ) {
    const msg = await this.chatService.saveMessage(
      payload.userId,
      payload.conversationId,
      payload.content,
      payload.imageUrl,
      payload.replyToText,
    );
    this.server.to(payload.conversationId).emit('newMessage', msg);
    return msg;
  }
}
