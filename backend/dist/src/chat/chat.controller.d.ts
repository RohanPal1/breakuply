import { ChatService } from './chat.service';
declare class ConnectDto {
    message?: string;
}
declare class RespondDto {
    accept: boolean;
}
export declare class ChatController {
    private readonly chatService;
    constructor(chatService: ChatService);
    sendRequest(req: {
        user: {
            userId: string;
        };
    }, receiverId: string, dto: ConnectDto): Promise<{
        id: string;
        senderId: string;
        receiverId: string;
        message: string | null;
        status: import("@prisma/client").$Enums.ConnectionStatus;
        createdAt: Date;
        updatedAt: Date;
    }>;
    removeConnection(req: {
        user: {
            userId: string;
        };
    }, targetUserId: string): Promise<{
        removed: boolean;
    }>;
    respond(req: {
        user: {
            userId: string;
        };
    }, connectionId: string, dto: RespondDto): Promise<{
        id: string;
        senderId: string;
        receiverId: string;
        message: string | null;
        status: import("@prisma/client").$Enums.ConnectionStatus;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getPending(req: {
        user: {
            userId: string;
        };
    }): Promise<({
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
    getSent(req: {
        user: {
            userId: string;
        };
    }): Promise<{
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
    getConversations(req: {
        user: {
            userId: string;
        };
    }): Promise<({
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
    getMessages(req: {
        user: {
            userId: string;
        };
    }, conversationId: string): Promise<{
        id: string;
        senderId: string;
        createdAt: Date;
        conversationId: string;
        content: string;
        imageUrl: string | null;
        replyToText: string | null;
        isRead: boolean;
    }[]>;
    getUnreadCount(req: {
        user: {
            userId: string;
        };
    }): Promise<{
        count: number;
    }>;
    markRead(req: {
        user: {
            userId: string;
        };
    }, conversationId: string): Promise<{
        ok: boolean;
    }>;
    getNotes(): Promise<{
        id: string;
        userId: string;
        content: string;
        displayName: string;
        avatarUrl: string | null;
    }[]>;
    upsertNote(req: {
        user: {
            userId: string;
        };
    }, body: {
        content: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        content: string;
    }>;
}
export {};
