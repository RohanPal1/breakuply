import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
export declare class SafetyService {
    private readonly prisma;
    private readonly redis;
    constructor(prisma: PrismaService, redis: RedisService);
    blockUser(blockerId: string, blockedId: string): Promise<{
        id: string;
        createdAt: Date;
        blockerId: string;
        blockedId: string;
    }>;
    reportUser(reporterId: string, reportedUserId: string, reason: string, details?: string): Promise<{
        id: string;
        status: import("@prisma/client").$Enums.ReportStatus;
        createdAt: Date;
        reason: string;
        details: string | null;
        reporterId: string;
        reportedUserId: string;
    }>;
    submitFeedback(userId: string, category: string, message: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        message: string;
        category: string;
    }>;
    getMyFeedback(userId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        message: string;
        category: string;
    }[]>;
    getAllReports(): Promise<({
        reporter: {
            profile: {
                displayName: string;
            } | null;
        };
        reportedUser: {
            profile: {
                displayName: string;
            } | null;
        };
    } & {
        id: string;
        status: import("@prisma/client").$Enums.ReportStatus;
        createdAt: Date;
        reason: string;
        details: string | null;
        reporterId: string;
        reportedUserId: string;
    })[]>;
    getAllFeedback(): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        message: string;
        category: string;
    }[]>;
}
