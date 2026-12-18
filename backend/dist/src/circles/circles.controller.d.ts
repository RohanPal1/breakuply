import { CirclesService } from './circles.service';
declare class CircleMessageDto {
    content: string;
}
export declare class CirclesController {
    private readonly circlesService;
    constructor(circlesService: CirclesService);
    list(): {
        slug: string;
        name: string;
        description: string;
    }[];
    getMessages(slug: string): Promise<{
        id: string;
        createdAt: Date;
        authorId: string;
        content: string;
        circleSlug: string;
        authorName: string;
    }[]>;
    postMessage(slug: string, req: {
        user: {
            userId: string;
        };
    }, dto: CircleMessageDto): Promise<{
        id: string;
        createdAt: Date;
        authorId: string;
        content: string;
        circleSlug: string;
        authorName: string;
    }>;
}
export {};
