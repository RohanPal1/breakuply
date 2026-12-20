import { ConnectionMode } from '@prisma/client';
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
export declare class MatchingService {
    private readonly prisma;
    private readonly redis;
    constructor(prisma: PrismaService, redis: RedisService);
    getRecommendations(userId: string, city?: string, gender?: string, name?: string): Promise<MatchRecommendation[]>;
    computeMatches(userId: string, city?: string, gender?: string, name?: string): Promise<MatchRecommendation[]>;
    private calculateCompatibility;
}
