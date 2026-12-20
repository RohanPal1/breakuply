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
Object.defineProperty(exports, "__esModule", { value: true });
exports.MatchingService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const redis_service_1 = require("../redis/redis.service");
let MatchingService = class MatchingService {
    prisma;
    redis;
    constructor(prisma, redis) {
        this.prisma = prisma;
        this.redis = redis;
    }
    async getRecommendations(userId, city, gender, name) {
        const cacheKey = `matches:${userId}:${city || 'all'}:${gender || 'all'}:${name || 'all'}`;
        const cached = await this.redis.getJson(cacheKey);
        if (cached)
            return cached;
        const recommendations = await this.computeMatches(userId, city, gender, name);
        await this.redis.setJson(cacheKey, recommendations, 300);
        return recommendations;
    }
    async computeMatches(userId, city, gender, name) {
        const currentUser = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { profile: true, breakupProfile: true },
        });
        if (!currentUser || !currentUser.profile)
            return [];
        const blocks = await this.prisma.block.findMany({
            where: { OR: [{ blockerId: userId }, { blockedId: userId }] },
        });
        const blockedIds = new Set(blocks.map((b) => (b.blockerId === userId ? b.blockedId : b.blockerId)));
        const connections = await this.prisma.connection.findMany({
            where: { OR: [{ senderId: userId }, { receiverId: userId }] },
            select: { senderId: true, receiverId: true },
        });
        const connectedIds = new Set(connections.map((c) => (c.senderId === userId ? c.receiverId : c.senderId)));
        const excludedIds = Array.from(new Set([...blockedIds, ...connectedIds]));
        const candidates = await this.prisma.user.findMany({
            where: {
                id: { not: userId, notIn: excludedIds },
                status: client_1.UserStatus.ACTIVE,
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
        const scored = [];
        for (const candidate of candidates) {
            if (!candidate.profile)
                continue;
            const { score, commonTags } = this.calculateCompatibility(currentUser.profile, currentUser.breakupProfile, candidate.profile, candidate.breakupProfile);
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
    calculateCompatibility(pA, bA, pB, bB) {
        const bScore = bA?.breakupReason && bB?.breakupReason && bA.breakupReason === bB.breakupReason ? 100 : 20;
        const eScore = bA?.emotionalStage && bB?.emotionalStage && bA.emotionalStage === bB.emotionalStage
            ? 100
            : 20;
        const sharedHobbies = pA.hobbies.filter((h) => pB.hobbies.includes(h));
        const iScore = pA.hobbies.length > 0 ? Math.min(100, (sharedHobbies.length / pA.hobbies.length) * 100) : 30;
        const rScore = bA?.duration && bB?.duration && bA.duration === bB.duration ? 100 : 30;
        const cScore = pA.communicationPref === pB.communicationPref ? 100 : 50;
        const sharedLangs = pA.languages.filter((l) => pB.languages.includes(l));
        const sameCity = pA.city && pB.city && pA.city.toLowerCase() === pB.city.toLowerCase();
        const lScore = sameCity ? 100 : sharedLangs.length > 0 ? 70 : 20;
        const total = 0.25 * bScore +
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
};
exports.MatchingService = MatchingService;
exports.MatchingService = MatchingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_service_1.RedisService])
], MatchingService);
//# sourceMappingURL=matching.service.js.map