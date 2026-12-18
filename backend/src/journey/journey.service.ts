import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JourneyService {
  constructor(private readonly prisma: PrismaService) {}

  async logMood(userId: string, mood: string, note?: string) {
    return this.prisma.moodEntry.create({
      data: { userId, mood, note },
    });
  }

  async getMoods(userId: string) {
    return this.prisma.moodEntry.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
  }

  async createJournal(userId: string, content: string, title?: string) {
    return this.prisma.journalEntry.create({
      data: { userId, content, title },
    });
  }

  async getJournals(userId: string) {
    return this.prisma.journalEntry.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
  }
}
