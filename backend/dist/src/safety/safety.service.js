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
exports.SafetyService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const redis_service_1 = require("../redis/redis.service");
let SafetyService = class SafetyService {
    prisma;
    redis;
    constructor(prisma, redis) {
        this.prisma = prisma;
        this.redis = redis;
    }
    async blockUser(blockerId, blockedId) {
        const block = await this.prisma.block.upsert({
            where: { blockerId_blockedId: { blockerId, blockedId } },
            update: {},
            create: { blockerId, blockedId },
        });
        await this.redis.del(`matches:${blockerId}`);
        await this.redis.del(`matches:${blockedId}`);
        return block;
    }
    async reportUser(reporterId, reportedUserId, reason, details) {
        return this.prisma.report.create({
            data: { reporterId, reportedUserId, reason, details },
        });
    }
    async submitFeedback(userId, category, message) {
        return this.prisma.feedback.create({
            data: { userId, category, message },
        });
    }
    async getMyFeedback(userId) {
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
};
exports.SafetyService = SafetyService;
exports.SafetyService = SafetyService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_service_1.RedisService])
], SafetyService);
//# sourceMappingURL=safety.service.js.map