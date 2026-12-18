import { PrismaService } from '../prisma/prisma.service';
export declare class JourneyService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    logMood(userId: string, mood: string, note?: string): Promise<{
        id: string;
        createdAt: Date;
        note: string | null;
        userId: string;
        mood: string;
    }>;
    getMoods(userId: string): Promise<{
        id: string;
        createdAt: Date;
        note: string | null;
        userId: string;
        mood: string;
    }[]>;
    createJournal(userId: string, content: string, title?: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        content: string;
        title: string | null;
    }>;
    getJournals(userId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        content: string;
        title: string | null;
    }[]>;
}
