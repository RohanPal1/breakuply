import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { IsString, MinLength } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RateLimitGuard } from '../common/rate-limit.guard';
import { CirclesService } from './circles.service';

class CircleMessageDto {
  @IsString() @MinLength(1) content!: string;
}

@UseGuards(JwtAuthGuard)
@Controller('circles')
export class CirclesController {
  constructor(private readonly circlesService: CirclesService) {}

  @Get()
  list() {
    return this.circlesService.listCircles();
  }

  @Get(':slug/messages')
  getMessages(@Param('slug') slug: string) {
    return this.circlesService.getMessages(slug);
  }

  @UseGuards(RateLimitGuard)
  @Post(':slug/messages')
  postMessage(
    @Param('slug') slug: string,
    @Req() req: { user: { userId: string } },
    @Body() dto: CircleMessageDto,
  ) {
    return this.circlesService.postMessage(slug, req.user.userId, dto.content);
  }
}
