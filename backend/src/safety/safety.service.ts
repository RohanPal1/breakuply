import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class SafetyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async blockUser(blockerId: string, blockedId: string) {
    const block = await this.prisma.block.upsert({
      where: { blockerId_blockedId: { blockerId, blockedId } },
      update: {},
      create: { blockerId, blockedId },
    });
    await this.redis.del(`matches:${blockerId}`);
    await this.redis.del(`matches:${blockedId}`);
    return block;
  }

  async reportUser(reporterId: string, reportedUserId: string, reason: string, details?: string) {
    return this.prisma.report.create({
      data: { reporterId, reportedUserId, reason, details },
    });
  }

  async submitFeedback(userId: string, category: string, message: string) {
    return this.prisma.feedback.create({
      data: { userId, category, message },
    });
  }

  async getMyFeedback(userId: string) {
    return this.prisma.feedback.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAllReports() {
    return this.prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        reporter: { select: { profile: { select: { displayName: true } } } },
        reportedUser: { select: { profile: { select: { displayName: true } } } },
      },
    });
  }

  async getAllFeedback() {
    return this.prisma.feedback.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }
}
