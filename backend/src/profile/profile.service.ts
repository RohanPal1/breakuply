import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { ConnectionMode } from '@prisma/client';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class ProfileService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    @InjectQueue('matching') private readonly matchingQueue: Queue,
  ) {}

  async getMyProfile(userId: string) {
    const [user, connections, posts] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          isAdultVerified: true,
          profile: true,
          breakupProfile: true,
        },
      }),
      this.prisma.connection.findMany({
        where: {
          status: 'ACCEPTED',
          OR: [{ senderId: userId }, { receiverId: userId }],
        },
        include: {
          sender: { select: { id: true, profile: { select: { displayName: true, avatarUrl: true } } } },
          receiver: { select: { id: true, profile: { select: { displayName: true, avatarUrl: true } } } },
        },
      }),
      this.prisma.post.findMany({
        where: { authorId: userId },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          topic: true,
          content: true,
          imageUrl: true,
          createdAt: true,
          _count: { select: { likes: true, comments: true } },
        },
      }),
    ]);

    const connectedUsers = connections.map((c) => (c.senderId === userId ? c.receiver : c.sender));

    return {
      ...user,
      connectionsCount: connectedUsers.length,
      connections: connectedUsers,
      postsCount: posts.length,
      posts,
    };
  }

  async updateAvatar(userId: string, avatarUrl: string) {
    return this.prisma.profile.update({
      where: { userId },
      data: { avatarUrl },
    });
  }

  async getPublicProfile(viewerId: string, targetUserId: string) {
    const blocked = await this.prisma.block.findFirst({
      where: {
        OR: [
          { blockerId: viewerId, blockedId: targetUserId },
          { blockerId: targetUserId, blockedId: viewerId },
        ],
      },
    });
    if (blocked) throw new NotFoundException('Profile not found.');

    const [user, connectionsCount, existingConnection] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: targetUserId },
        select: {
          id: true,
          isAdultVerified: true,
          profile: true,
          breakupProfile: true,
        },
      }),
      this.prisma.connection.count({
        where: {
          status: 'ACCEPTED',
          OR: [{ senderId: targetUserId }, { receiverId: targetUserId }],
        },
      }),
      this.prisma.connection.findFirst({
        where: {
          OR: [
            { senderId: viewerId, receiverId: targetUserId },
            { senderId: targetUserId, receiverId: viewerId },
          ],
        },
      }),
    ]);
    if (!user || !user.profile) throw new NotFoundException('Profile not found.');

    const isConnected = existingConnection?.status === 'ACCEPTED';
    const connectionStatus = isConnected
      ? 'ACCEPTED'
      : existingConnection?.status === 'PENDING'
        ? 'PENDING'
        : 'NONE';
    const canViewDetails = user.profile.isPublic || isConnected || viewerId === targetUserId;

    const posts = canViewDetails
      ? await this.prisma.post.findMany({
          where: { authorId: targetUserId, isAnonymous: false },
          orderBy: { createdAt: 'desc' },
          select: { id: true, topic: true, content: true, imageUrl: true, createdAt: true },
        })
      : [];

    return {
      id: user.id,
      displayName: user.profile.displayName,
      avatarUrl: user.profile.avatarUrl,
      isPublic: user.profile.isPublic,
      canViewDetails,
      connectionStatus,
      connectionsCount,
      postsCount: posts.length,
      posts,
      city: canViewDetails && user.profile.showLocation ? user.profile.city : null,
      bio: canViewDetails ? user.profile.bio : null,
      hobbies: canViewDetails ? user.profile.hobbies : [],
      connectionModes: user.profile.connectionModes,
      breakupProfile:
        canViewDetails && user.breakupProfile?.isVisibleToMatches
          ? {
              duration: user.breakupProfile.duration,
              breakupReason: user.breakupProfile.breakupReason,
              emotionalStage: user.breakupProfile.emotionalStage,
              tags: user.breakupProfile.tags,
            }
          : null,
    };
  }

  async updateProfile(
    userId: string,
    data: {
      displayName?: string;
      gender?: string;
      city?: string;
      bio?: string;
      languages?: string[];
      hobbies?: string[];
      communicationPref?: string;
      connectionModes?: ConnectionMode[];
      showLocation?: boolean;
      isPublic?: boolean;
    },
  ) {
    const updated = await this.prisma.profile.upsert({
      where: { userId },
      update: data,
      create: {
        ...data,
        userId,
        displayName: data.displayName ?? 'Member',
      },
    });

    try {
      await this.redis.del(`matches:${userId}`);
      await this.matchingQueue.add(
        'recompute-matches',
        { userId },
        { attempts: 3, backoff: { type: 'exponential', delay: 1000 } },
      );
    } catch {
      // Non-fatal if Redis/BullMQ is unavailable
    }
    return updated;
  }

  async updateBreakupProfile(
    userId: string,
    data: {
      duration?: string;
      breakupDate?: string;
      breakupReason?: string;
      emotionalStage?: string;
      tags?: string[];
      isVisibleToMatches?: boolean;
    },
  ) {
    const updated = await this.prisma.breakupProfile.upsert({
      where: { userId },
      update: {
        ...data,
        breakupDate: data.breakupDate ? new Date(data.breakupDate) : undefined,
      },
      create: {
        userId,
        ...data,
        breakupDate: data.breakupDate ? new Date(data.breakupDate) : undefined,
      },
    });

    try {
      await this.redis.del(`matches:${userId}`);
      await this.matchingQueue.add(
        'recompute-matches',
        { userId },
        { attempts: 3, backoff: { type: 'exponential', delay: 1000 } },
      );
    } catch {
      // Non-fatal if Redis/BullMQ is unavailable
    }
    return updated;
  }
}
