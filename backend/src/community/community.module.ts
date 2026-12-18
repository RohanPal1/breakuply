import { Module } from '@nestjs/common';
import { UploadService } from '../common/upload.service';
import { CommunityController } from './community.controller';
import { CommunityService } from './community.service';

@Module({
  controllers: [CommunityController],
  providers: [CommunityService, UploadService],
})
export class CommunityModule {}
