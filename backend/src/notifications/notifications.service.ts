import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, type: string, message: string, linkUrl?: string) {
    return this.prisma.notification.create({
      data: { userId, type, message, linkUrl },
    });
  }

  async getMyNotifications(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }

  async markAllRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  async reengageInactiveUsers(days = 3) {
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const inactiveUsers = await this.prisma.user.findMany({
      where: { status: 'ACTIVE', updatedAt: { lt: cutoff } },
      select: { id: true },
      take: 100,
    });

    for (const u of inactiveUsers) {
      await this.create(
        u.id,
        'REENGAGEMENT',
        'New stories and people who understand are waiting for you on Breakuply.',
        '/community',
      );
    }

    return { notified: inactiveUsers.length };
  }
}
