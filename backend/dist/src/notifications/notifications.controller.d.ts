import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    getMine(req: {
        user: {
            userId: string;
        };
    }): Promise<{
        id: string;
        createdAt: Date;
        message: string;
        type: string;
        userId: string;
        linkUrl: string | null;
        isRead: boolean;
    }[]>;
    markAllRead(req: {
        user: {
            userId: string;
        };
    }): Promise<import("@prisma/client").Prisma.BatchPayload>;
    reengage(): Promise<{
        notified: number;
    }>;
}
