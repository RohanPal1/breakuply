import { JourneyService } from './journey.service';
declare class LogMoodDto {
    mood: string;
    note?: string;
}
declare class CreateJournalDto {
    title?: string;
    content: string;
}
export declare class JourneyController {
    private readonly journeyService;
    constructor(journeyService: JourneyService);
    logMood(req: {
        user: {
            userId: string;
        };
    }, dto: LogMoodDto): Promise<{
        id: string;
        createdAt: Date;
        note: string | null;
        userId: string;
        mood: string;
    }>;
    getMoods(req: {
        user: {
            userId: string;
        };
    }): Promise<{
        id: string;
        createdAt: Date;
        note: string | null;
        userId: string;
        mood: string;
    }[]>;
    createJournal(req: {
        user: {
            userId: string;
        };
    }, dto: CreateJournalDto): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        content: string;
        title: string | null;
    }>;
    getJournals(req: {
        user: {
            userId: string;
        };
    }): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        content: string;
        title: string | null;
    }[]>;
}
export {};
