import { OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
export declare class ChatGateway implements OnGatewayDisconnect {
    private readonly chatService;
    server: Server;
    private readonly socketToUser;
    private readonly onlineUsers;
    constructor(chatService: ChatService);
    handleDisconnect(client: Socket): void;
    handleRegister(client: Socket, payload: {
        userId: string;
    }): void;
    handleJoin(client: Socket, payload: {
        conversationId: string;
    }): {
        joined: string;
    };
    handleTyping(client: Socket, payload: {
        conversationId: string;
        userId: string;
    }): void;
    handleStopTyping(client: Socket, payload: {
        conversationId: string;
        userId: string;
    }): void;
    handleMessage(payload: {
        userId: string;
        conversationId: string;
        content: string;
        imageUrl?: string;
        replyToText?: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        isRead: boolean;
        content: string;
        imageUrl: string | null;
        senderId: string;
        conversationId: string;
        replyToText: string | null;
    }>;
}
