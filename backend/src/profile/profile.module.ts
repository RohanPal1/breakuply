import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';

@Module({
  imports: [BullModule.registerQueue({ name: 'matching' })],
  controllers: [ProfileController],
  providers: [ProfileService],
})
export class ProfileModule {}
