import { MatchingService } from './matching.service';
export declare class MatchingController {
    private readonly matchingService;
    constructor(matchingService: MatchingService);
    discover(req: {
        user: {
            userId: string;
        };
    }, city?: string): Promise<import("./matching.service").MatchRecommendation[]>;
}
