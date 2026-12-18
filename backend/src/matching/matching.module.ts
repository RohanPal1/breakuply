import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { MatchingController } from './matching.controller';
import { MatchingProcessor } from './matching.processor';
import { MatchingService } from './matching.service';

@Module({
  imports: [BullModule.registerQueue({ name: 'matching' })],
  controllers: [MatchingController],
  providers: [MatchingService, MatchingProcessor],
  exports: [MatchingService],
})
export class MatchingModule {}
