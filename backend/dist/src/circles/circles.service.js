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
exports.CirclesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const CIRCLES = [
    { slug: 'long-distance', name: 'Long-Distance Healing', description: 'For anyone navigating a long-distance breakup.' },
    { slug: 'sudden-breakup', name: 'Sudden Breakups', description: 'Processing unexpected endings together.' },
    { slug: 'rebuilding-confidence', name: 'Rebuilding Confidence', description: 'Focus on self-worth, habits, and moving forward.' },
    { slug: 'new-city-friends', name: 'New City & Friends', description: 'Meet supportive people and start fresh.' },
];
let CirclesService = class CirclesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    listCircles() {
        return CIRCLES;
    }
    async getMessages(circleSlug) {
        return this.prisma.circleMessage.findMany({
            where: { circleSlug },
            orderBy: { createdAt: 'asc' },
            take: 50,
        });
    }
    async postMessage(circleSlug, authorId, content) {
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
};
exports.CirclesService = CirclesService;
exports.CirclesService = CirclesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CirclesService);
//# sourceMappingURL=circles.service.js.map