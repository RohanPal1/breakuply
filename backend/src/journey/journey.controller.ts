import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { IsOptional, IsString, MinLength } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { JourneyService } from './journey.service';

class LogMoodDto {
  @IsString() mood!: string;
  @IsOptional() @IsString() note?: string;
}

class CreateJournalDto {
  @IsOptional() @IsString() title?: string;
  @IsString() @MinLength(1) content!: string;
}

@UseGuards(JwtAuthGuard)
@Controller('journey')
export class JourneyController {
  constructor(private readonly journeyService: JourneyService) {}

  @Post('mood')
  logMood(@Req() req: { user: { userId: string } }, @Body() dto: LogMoodDto) {
    return this.journeyService.logMood(req.user.userId, dto.mood, dto.note);
  }

  @Get('mood')
  getMoods(@Req() req: { user: { userId: string } }) {
    return this.journeyService.getMoods(req.user.userId);
  }

  @Post('journal')
  createJournal(@Req() req: { user: { userId: string } }, @Body() dto: CreateJournalDto) {
    return this.journeyService.createJournal(req.user.userId, dto.content, dto.title);
  }

  @Get('journal')
  getJournals(@Req() req: { user: { userId: string } }) {
    return this.journeyService.getJournals(req.user.userId);
  }
}
