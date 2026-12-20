import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { MatchingService } from './matching.service';

@UseGuards(JwtAuthGuard)
@Controller('matching')
export class MatchingController {
  constructor(private readonly matchingService: MatchingService) {}

  @Get('discover')
  discover(
    @Req() req: { user: { userId: string } },
    @Query('city') city?: string,
    @Query('gender') gender?: string,
    @Query('name') name?: string,
  ) {
    return this.matchingService.getRecommendations(req.user.userId, city, gender, name);
  }
}
