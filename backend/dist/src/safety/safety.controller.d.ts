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
        status: import("@prisma/client").$Enums.ReportStatus;
        id: string;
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
        message: string;
        id: string;
        createdAt: Date;
        userId: string;
        category: string;
    }>;
    getMyFeedback(req: {
        user: {
            userId: string;
        };
    }): Promise<{
        message: string;
        id: string;
        createdAt: Date;
        userId: string;
        category: string;
    }[]>;
}
export {};
