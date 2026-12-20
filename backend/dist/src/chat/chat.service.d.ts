import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
export declare class ChatService {
    private readonly prisma;
    private readonly notifications;
    constructor(prisma: PrismaService, notifications: NotificationsService);
    sendConnectionRequest(senderId: string, receiverId: string, message?: string): Promise<{
        id: string;
        senderId: string;
        receiverId: string;
        message: string | null;
        status: import("@prisma/client").$Enums.ConnectionStatus;
        createdAt: Date;
        updatedAt: Date;
    }>;
    removeConnection(userId: string, targetUserId: string): Promise<{
        removed: boolean;
    }>;
    respondToConnection(userId: string, connectionId: string, accept: boolean): Promise<{
        id: string;
        senderId: string;
        receiverId: string;
        message: string | null;
        status: import("@prisma/client").$Enums.ConnectionStatus;
        createdAt: Date;
        updatedAt: Date;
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
        senderId: string;
        receiverId: string;
        message: string | null;
        status: import("@prisma/client").$Enums.ConnectionStatus;
        createdAt: Date;
        updatedAt: Date;
    })[]>;
    getSentRequests(userId: string): Promise<{
        id: string;
        receiverId: string;
        status: import("@prisma/client").$Enums.ConnectionStatus;
        createdAt: Date;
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
            senderId: string;
            createdAt: Date;
            conversationId: string;
            content: string;
            imageUrl: string | null;
            replyToText: string | null;
            isRead: boolean;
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
            conversationId: string;
            joinedAt: Date;
        })[];
    } & {
        id: string;
        createdAt: Date;
    })[]>;
    getMessages(userId: string, conversationId: string): Promise<{
        id: string;
        senderId: string;
        createdAt: Date;
        conversationId: string;
        content: string;
        imageUrl: string | null;
        replyToText: string | null;
        isRead: boolean;
    }[]>;
    saveMessage(userId: string, conversationId: string, content: string, imageUrl?: string, replyToText?: string): Promise<{
        id: string;
        senderId: string;
        createdAt: Date;
        conversationId: string;
        content: string;
        imageUrl: string | null;
        replyToText: string | null;
        isRead: boolean;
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
