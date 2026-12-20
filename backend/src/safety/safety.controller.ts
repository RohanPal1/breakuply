import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { IsOptional, IsString, MinLength } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SafetyService } from './safety.service';

class ReportDto {
  @IsString() reason!: string;
  @IsOptional() @IsString() details?: string;
}

class FeedbackDto {
  @IsString() category!: string;
  @IsString() @MinLength(3) message!: string;
}

@UseGuards(JwtAuthGuard)
@Controller('safety')
export class SafetyController {
  constructor(private readonly safetyService: SafetyService) {}

  @Post('block/:userId')
  blockUser(@Req() req: { user: { userId: string } }, @Param('userId') blockedId: string) {
    return this.safetyService.blockUser(req.user.userId, blockedId);
  }

  @Post('report/:userId')
  reportUser(
    @Req() req: { user: { userId: string } },
    @Param('userId') reportedUserId: string,
    @Body() dto: ReportDto,
  ) {
    return this.safetyService.reportUser(req.user.userId, reportedUserId, dto.reason, dto.details);
  }

  @Post('feedback')
  submitFeedback(@Req() req: { user: { userId: string } }, @Body() dto: FeedbackDto) {
    return this.safetyService.submitFeedback(req.user.userId, dto.category, dto.message);
  }

  @Get('feedback')
  getMyFeedback(@Req() req: { user: { userId: string } }) {
    return this.safetyService.getMyFeedback(req.user.userId);
  }

  @Get('admin/reports')
  getAllReports() {
    return this.safetyService.getAllReports();
  }

  @Get('admin/feedback')
  getAllFeedback() {
    return this.safetyService.getAllFeedback();
  }
}
