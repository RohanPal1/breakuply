import { PrismaService } from '../prisma/prisma.service';
export declare class NotificationsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(userId: string, type: string, message: string, linkUrl?: string): Promise<{
        id: string;
        createdAt: Date;
        message: string;
        type: string;
        userId: string;
        linkUrl: string | null;
        isRead: boolean;
    }>;
    getMyNotifications(userId: string): Promise<{
        id: string;
        createdAt: Date;
        message: string;
        type: string;
        userId: string;
        linkUrl: string | null;
        isRead: boolean;
    }[]>;
    markAllRead(userId: string): Promise<import("@prisma/client").Prisma.BatchPayload>;
    reengageInactiveUsers(days?: number): Promise<{
        notified: number;
    }>;
}
