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
        status: import("@prisma/client").$Enums.ConnectionStatus;
        createdAt: Date;
        updatedAt: Date;
        message: string | null;
        senderId: string;
        receiverId: string;
    }>;
    respond(req: {
        user: {
            userId: string;
        };
    }, connectionId: string, dto: RespondDto): Promise<{
        id: string;
        status: import("@prisma/client").$Enums.ConnectionStatus;
        createdAt: Date;
        updatedAt: Date;
        message: string | null;
        senderId: string;
        receiverId: string;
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
        status: import("@prisma/client").$Enums.ConnectionStatus;
        createdAt: Date;
        updatedAt: Date;
        message: string | null;
        senderId: string;
        receiverId: string;
    })[]>;
    getSent(req: {
        user: {
            userId: string;
        };
    }): Promise<{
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
    getConversations(req: {
        user: {
            userId: string;
        };
    }): Promise<({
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
    getMessages(req: {
        user: {
            userId: string;
        };
    }, conversationId: string): Promise<{
        id: string;
        createdAt: Date;
        isRead: boolean;
        content: string;
        imageUrl: string | null;
        senderId: string;
        conversationId: string;
        replyToText: string | null;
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
