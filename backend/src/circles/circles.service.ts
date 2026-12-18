import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const CIRCLES = [
  { slug: 'long-distance', name: 'Long-Distance Healing', description: 'For anyone navigating a long-distance breakup.' },
  { slug: 'sudden-breakup', name: 'Sudden Breakups', description: 'Processing unexpected endings together.' },
  { slug: 'rebuilding-confidence', name: 'Rebuilding Confidence', description: 'Focus on self-worth, habits, and moving forward.' },
  { slug: 'new-city-friends', name: 'New City & Friends', description: 'Meet supportive people and start fresh.' },
];

@Injectable()
export class CirclesService {
  constructor(private readonly prisma: PrismaService) {}

  listCircles() {
    return CIRCLES;
  }

  async getMessages(circleSlug: string) {
    return this.prisma.circleMessage.findMany({
      where: { circleSlug },
      orderBy: { createdAt: 'asc' },
      take: 50,
    });
  }

  async postMessage(circleSlug: string, authorId: string, content: string) {
    const profile = await this.prisma.profile.findUnique({
      where: { userId: authorId },
      select: { displayName: true },
    });
    return this.prisma.circleMessage.create({
      data: {
        circleSlug,
        authorId,
        authorName: profile?.displayName ?? 'Member',
        content,
      },
    });
  }
}
