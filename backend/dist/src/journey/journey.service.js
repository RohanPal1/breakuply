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
exports.JourneyService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let JourneyService = class JourneyService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async logMood(userId, mood, note) {
        return this.prisma.moodEntry.create({
            data: { userId, mood, note },
        });
    }
    async getMoods(userId) {
        return this.prisma.moodEntry.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 30,
        });
    }
    async createJournal(userId, content, title) {
        return this.prisma.journalEntry.create({
            data: { userId, content, title },
        });
    }
    async getJournals(userId) {
        return this.prisma.journalEntry.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 30,
        });
    }
};
exports.JourneyService = JourneyService;
exports.JourneyService = JourneyService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], JourneyService);
//# sourceMappingURL=journey.service.js.map