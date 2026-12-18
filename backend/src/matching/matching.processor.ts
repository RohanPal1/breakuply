import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { RedisService } from '../redis/redis.service';
import { MatchingService } from './matching.service';

@Processor('matching')
export class MatchingProcessor extends WorkerHost {
  private readonly logger = new Logger(MatchingProcessor.name);

  constructor(
    private readonly matchingService: MatchingService,
    private readonly redis: RedisService,
  ) {
    super();
  }

  async process(job: Job<{ userId: string }>): Promise<void> {
    if (job.name === 'recompute-matches') {
      const { userId } = job.data;
      this.logger.debug(`Recomputing matches for user ${userId}`);
      const recommendations = await this.matchingService.computeMatches(userId);
      await this.redis.setJson(`matches:${userId}`, recommendations, 300);
    }
  }
}
