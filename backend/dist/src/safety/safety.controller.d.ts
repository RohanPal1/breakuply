import { SafetyService } from './safety.service';
declare class ReportDto {
    reason: string;
    details?: string;
}
declare class FeedbackDto {
    category: string;
    message: string;
}
export declare class SafetyController {
    private readonly safetyService;
    constructor(safetyService: SafetyService);
    blockUser(req: {
        user: {
            userId: string;
        };
    }, blockedId: string): Promise<{
        id: string;
        createdAt: Date;
        blockerId: string;
        blockedId: string;
    }>;
    reportUser(req: {
        user: {
            userId: string;
        };
    }, reportedUserId: string, dto: ReportDto): Promise<{
        id: string;
        status: import("@prisma/client").$Enums.ReportStatus;
        createdAt: Date;
        reason: string;
        details: string | null;
        reporterId: string;
        reportedUserId: string;
    }>;
    submitFeedback(req: {
        user: {
            userId: string;
        };
    }, dto: FeedbackDto): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        message: string;
        category: string;
    }>;
    getMyFeedback(req: {
        user: {
            userId: string;
        };
    }): Promise<{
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
export {};
