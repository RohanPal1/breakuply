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
var MatchingProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MatchingProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const redis_service_1 = require("../redis/redis.service");
const matching_service_1 = require("./matching.service");
let MatchingProcessor = MatchingProcessor_1 = class MatchingProcessor extends bullmq_1.WorkerHost {
    matchingService;
    redis;
    logger = new common_1.Logger(MatchingProcessor_1.name);
    constructor(matchingService, redis) {
        super();
        this.matchingService = matchingService;
        this.redis = redis;
    }
    async process(job) {
        if (job.name === 'recompute-matches') {
            const { userId } = job.data;
            this.logger.debug(`Recomputing matches for user ${userId}`);
            const recommendations = await this.matchingService.computeMatches(userId);
            await this.redis.setJson(`matches:${userId}`, recommendations, 300);
        }
    }
};
exports.MatchingProcessor = MatchingProcessor;
exports.MatchingProcessor = MatchingProcessor = MatchingProcessor_1 = __decorate([
    (0, bullmq_1.Processor)('matching'),
    __metadata("design:paramtypes", [matching_service_1.MatchingService,
        redis_service_1.RedisService])
], MatchingProcessor);
//# sourceMappingURL=matching.processor.js.map