import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
export declare class ChatService {
    private readonly prisma;
    private readonly notifications;
    constructor(prisma: PrismaService, notifications: NotificationsService);
    sendConnectionRequest(senderId: string, receiverId: string, message?: string): Promise<{
        id: string;
        status: import("@prisma/client").$Enums.ConnectionStatus;
        createdAt: Date;
        updatedAt: Date;
        message: string | null;
        senderId: string;
        receiverId: string;
    }>;
    respondToConnection(userId: string, connectionId: string, accept: boolean): Promise<{
        id: string;
        status: import("@prisma/client").$Enums.ConnectionStatus;
        createdAt: Date;
        updatedAt: Date;
        message: string | null;
        senderId: string;
        receiverId: string;
    }>;
    getPendingRequests(userId: string): Promise<({
        sender: {
            id: string;
            profile: {
                displayName: string;
            } | null;
        };
    } & {
        id: string;
        status: import("@prisma/client").$Enums.ConnectionStatus;
        createdAt: Date;
        updatedAt: Date;
        message: string | null;
        senderId: string;
        receiverId: string;
    })[]>;
    getSentRequests(userId: string): Promise<{
        id: string;
        status: import("@prisma/client").$Enums.ConnectionStatus;
        createdAt: Date;
        receiverId: string;
        receiver: {
            id: string;
            profile: {
                displayName: string;
            } | null;
        };
    }[]>;
    getConversations(userId: string): Promise<({
        messages: {
            id: string;
            createdAt: Date;
            isRead: boolean;
            content: string;
            imageUrl: string | null;
            senderId: string;
            conversationId: string;
            replyToText: string | null;
        }[];
        members: ({
            user: {
                id: string;
                profile: {
                    displayName: string;
                } | null;
            };
        } & {
            id: string;
            userId: string;
            joinedAt: Date;
            conversationId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
    })[]>;
    getMessages(userId: string, conversationId: string): Promise<{
        id: string;
        createdAt: Date;
        isRead: boolean;
        content: string;
        imageUrl: string | null;
        senderId: string;
        conversationId: string;
        replyToText: string | null;
    }[]>;
    saveMessage(userId: string, conversationId: string, content: string, imageUrl?: string, replyToText?: string): Promise<{
        id: string;
        createdAt: Date;
        isRead: boolean;
        content: string;
        imageUrl: string | null;
        senderId: string;
        conversationId: string;
        replyToText: string | null;
    }>;
    getUnreadCount(userId: string): Promise<{
        count: number;
    }>;
    markConversationRead(userId: string, conversationId: string): Promise<{
        ok: boolean;
    }>;
    upsertNote(userId: string, content: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        content: string;
    }>;
    getNotes(): Promise<{
        id: string;
        userId: string;
        content: string;
        displayName: string;
        avatarUrl: string | null;
    }[]>;
}
