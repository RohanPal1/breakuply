import { Injectable } from '@nestjs/common';
import { ConnectionMode, UserStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

export interface MatchRecommendation {
  userId: string;
  displayName: string;
  city: string | null;
  bio: string | null;
  hobbies: string[];
  commonTags: string[];
  score: number;
  connectionModes: ConnectionMode[];
}

@Injectable()
export class MatchingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getRecommendations(
    userId: string,
    city?: string,
    gender?: string,
    name?: string,
  ): Promise<MatchRecommendation[]> {
    const cacheKey = `matches:${userId}:${city || 'all'}:${gender || 'all'}:${name || 'all'}`;
    const cached = await this.redis.getJson<MatchRecommendation[]>(cacheKey);
    if (cached) return cached;

    const recommendations = await this.computeMatches(userId, city, gender, name);
    await this.redis.setJson(cacheKey, recommendations, 300);
    return recommendations;
  }

  async computeMatches(
    userId: string,
    city?: string,
    gender?: string,
    name?: string,
  ): Promise<MatchRecommendation[]> {
    const currentUser = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true, breakupProfile: true },
    });

    if (!currentUser || !currentUser.profile) return [];

    const blocks = await this.prisma.block.findMany({
      where: { OR: [{ blockerId: userId }, { blockedId: userId }] },
    });
    const blockedIds = new Set(
      blocks.map((b) => (b.blockerId === userId ? b.blockedId : b.blockerId)),
    );

    const connections = await this.prisma.connection.findMany({
      where: { OR: [{ senderId: userId }, { receiverId: userId }] },
      select: { senderId: true, receiverId: true },
    });
    const connectedIds = new Set(
      connections.map((c) => (c.senderId === userId ? c.receiverId : c.senderId)),
    );

    const excludedIds = Array.from(new Set([...blockedIds, ...connectedIds]));

    const candidates = await this.prisma.user.findMany({
      where: {
        id: { not: userId, notIn: excludedIds },
        status: UserStatus.ACTIVE,
        isAdultVerified: true,
        profile: {
          is: {
            ...(city ? { city: { contains: city, mode: 'insensitive' }, showLocation: true } : {}),
            ...(gender ? { gender } : {}),
            ...(name ? { displayName: { contains: name, mode: 'insensitive' } } : {}),
          },
        },
      },
      include: { profile: true, breakupProfile: true },
      take: 100,
    });

    const scored: MatchRecommendation[] = [];

    for (const candidate of candidates) {
      if (!candidate.profile) continue;

      const { score, commonTags } = this.calculateCompatibility(
        currentUser.profile,
        currentUser.breakupProfile,
        candidate.profile,
        candidate.breakupProfile,
      );

      scored.push({
        userId: candidate.id,
        displayName: candidate.profile.displayName,
        city: candidate.profile.showLocation ? candidate.profile.city : null,
        bio: candidate.profile.bio,
        hobbies: candidate.profile.hobbies,
        commonTags,
        score,
        connectionModes: candidate.profile.connectionModes,
      });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 20);
  }

  private calculateCompatibility(
    pA: {
      hobbies: string[];
      languages: string[];
      city: string | null;
      communicationPref: string;
    },
    bA: {
      breakupReason: string | null;
      emotionalStage: string | null;
      duration: string | null;
      tags: string[];
    } | null,
    pB: {
      hobbies: string[];
      languages: string[];
      city: string | null;
      communicationPref: string;
    },
    bB: {
      breakupReason: string | null;
      emotionalStage: string | null;
      duration: string | null;
      tags: string[];
    } | null,
  ): { score: number; commonTags: string[] } {
    // B: Breakup circumstances (25%)
    const bScore =
      bA?.breakupReason && bB?.breakupReason && bA.breakupReason === bB.breakupReason ? 100 : 20;

    // E: Emotional stage (25%)
    const eScore =
      bA?.emotionalStage && bB?.emotionalStage && bA.emotionalStage === bB.emotionalStage
        ? 100
        : 20;

    // I: Shared interests (20%)
    const sharedHobbies = pA.hobbies.filter((h) => pB.hobbies.includes(h));
    const iScore = pA.hobbies.length > 0 ? Math.min(100, (sharedHobbies.length / pA.hobbies.length) * 100) : 30;

    // R: Relationship background (10%)
    const rScore = bA?.duration && bB?.duration && bA.duration === bB.duration ? 100 : 30;

    // C: Communication preferences (10%)
    const cScore = pA.communicationPref === pB.communicationPref ? 100 : 50;

    // L: Location & language (10%)
    const sharedLangs = pA.languages.filter((l) => pB.languages.includes(l));
    const sameCity = pA.city && pB.city && pA.city.toLowerCase() === pB.city.toLowerCase();
    const lScore = sameCity ? 100 : sharedLangs.length > 0 ? 70 : 20;

    const total =
      0.25 * bScore +
      0.25 * eScore +
      0.2 * iScore +
      0.1 * rScore +
      0.1 * cScore +
      0.1 * lScore;

    const tagsA = bA?.tags ?? [];
    const tagsB = bB?.tags ?? [];
    const commonTags = tagsA.filter((t) => tagsB.includes(t));

    return {
      score: Math.round(total),
      commonTags: [...new Set([...commonTags, ...sharedHobbies])],
    };
  }
}
