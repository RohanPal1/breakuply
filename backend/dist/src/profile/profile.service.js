"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProfileService = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("@nestjs/bullmq");
const bullmq_2 = require("bullmq");
const prisma_service_1 = require("../prisma/prisma.service");
const redis_service_1 = require("../redis/redis.service");
let ProfileService = class ProfileService {
    prisma;
    redis;
    matchingQueue;
    constructor(prisma, redis, matchingQueue) {
        this.prisma = prisma;
        this.redis = redis;
        this.matchingQueue = matchingQueue;
    }
    async getMyProfile(userId) {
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
    async updateAvatar(userId, avatarUrl) {
        return this.prisma.profile.update({
            where: { userId },
            data: { avatarUrl },
        });
    }
    async getPublicProfile(viewerId, targetUserId) {
        const blocked = await this.prisma.block.findFirst({
            where: {
                OR: [
                    { blockerId: viewerId, blockedId: targetUserId },
                    { blockerId: targetUserId, blockedId: viewerId },
                ],
            },
        });
        if (blocked)
            throw new common_1.NotFoundException('Profile not found.');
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
        if (!user || !user.profile)
            throw new common_1.NotFoundException('Profile not found.');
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
            breakupProfile: canViewDetails && user.breakupProfile?.isVisibleToMatches
                ? {
                    duration: user.breakupProfile.duration,
                    breakupReason: user.breakupProfile.breakupReason,
                    emotionalStage: user.breakupProfile.emotionalStage,
                    tags: user.breakupProfile.tags,
                }
                : null,
        };
    }
    async updateProfile(userId, data) {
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
            await this.matchingQueue.add('recompute-matches', { userId }, { attempts: 3, backoff: { type: 'exponential', delay: 1000 } });
        }
        catch {
        }
        return updated;
    }
    async updateBreakupProfile(userId, data) {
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
            await this.matchingQueue.add('recompute-matches', { userId }, { attempts: 3, backoff: { type: 'exponential', delay: 1000 } });
        }
        catch {
        }
        return updated;
    }
};
exports.ProfileService = ProfileService;
exports.ProfileService = ProfileService = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, bullmq_1.InjectQueue)('matching')),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_service_1.RedisService,
        bullmq_2.Queue])
], ProfileService);
//# sourceMappingURL=profile.service.js.map