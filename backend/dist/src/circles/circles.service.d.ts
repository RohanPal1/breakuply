import { PrismaService } from '../prisma/prisma.service';
export declare class CirclesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    listCircles(): {
        slug: string;
        name: string;
        description: string;
    }[];
    getMessages(circleSlug: string): Promise<{
        id: string;
        createdAt: Date;
        content: string;
        authorId: string;
        circleSlug: string;
        authorName: string;
    }[]>;
    postMessage(circleSlug: string, authorId: string, content: string): Promise<{
        id: string;
        createdAt: Date;
        content: string;
        authorId: string;
        circleSlug: string;
        authorName: string;
    }>;
}
