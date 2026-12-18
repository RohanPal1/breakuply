import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { RedisService } from '../redis/redis.service';
import { MatchingService } from './matching.service';
export declare class MatchingProcessor extends WorkerHost {
    private readonly matchingService;
    private readonly redis;
    private readonly logger;
    constructor(matchingService: MatchingService, redis: RedisService);
    process(job: Job<{
        userId: string;
    }>): Promise<void>;
}
