import { ConnectionMode } from '@prisma/client';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
export declare class ProfileService {
    private readonly prisma;
    private readonly redis;
    private readonly matchingQueue;
    constructor(prisma: PrismaService, redis: RedisService, matchingQueue: Queue);
    getMyProfile(userId: string): Promise<{
        connectionsCount: number;
        connections: {
            id: string;
            profile: {
                displayName: string;
                avatarUrl: string | null;
            } | null;
        }[];
        postsCount: number;
        posts: {
            id: string;
            topic: string;
            content: string;
            imageUrl: string | null;
            createdAt: Date;
            _count: {
                comments: number;
                likes: number;
            };
        }[];
        id?: string | undefined;
        email?: string | null | undefined;
        isAdultVerified?: boolean | undefined;
        profile?: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            displayName: string;
            avatarUrl: string | null;
            isPublic: boolean;
            birthDate: Date | null;
            gender: string | null;
            city: string | null;
            bio: string | null;
            languages: string[];
            hobbies: string[];
            communicationPref: string;
            connectionModes: import("@prisma/client").$Enums.ConnectionMode[];
            showLocation: boolean;
        } | null | undefined;
        breakupProfile?: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            duration: string | null;
            breakupDate: Date | null;
            breakupReason: string | null;
            emotionalStage: string | null;
            tags: string[];
            isVisibleToMatches: boolean;
        } | null | undefined;
    }>;
    updateAvatar(userId: string, avatarUrl: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        displayName: string;
        avatarUrl: string | null;
        isPublic: boolean;
        birthDate: Date | null;
        gender: string | null;
        city: string | null;
        bio: string | null;
        languages: string[];
        hobbies: string[];
        communicationPref: string;
        connectionModes: import("@prisma/client").$Enums.ConnectionMode[];
        showLocation: boolean;
    }>;
    getPublicProfile(viewerId: string, targetUserId: string): Promise<{
        id: string;
        displayName: string;
        avatarUrl: string | null;
        isPublic: boolean;
        canViewDetails: boolean;
        connectionStatus: string;
        connectionsCount: number;
        postsCount: number;
        posts: {
            id: string;
            topic: string;
            content: string;
            imageUrl: string | null;
            createdAt: Date;
        }[];
        city: string | null;
        bio: string | null;
        hobbies: string[];
        connectionModes: import("@prisma/client").$Enums.ConnectionMode[];
        breakupProfile: {
            duration: string | null;
            breakupReason: string | null;
            emotionalStage: string | null;
            tags: string[];
        } | null;
    }>;
    updateProfile(userId: string, data: {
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
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        displayName: string;
        avatarUrl: string | null;
        isPublic: boolean;
        birthDate: Date | null;
        gender: string | null;
        city: string | null;
        bio: string | null;
        languages: string[];
        hobbies: string[];
        communicationPref: string;
        connectionModes: import("@prisma/client").$Enums.ConnectionMode[];
        showLocation: boolean;
    }>;
    updateBreakupProfile(userId: string, data: {
        duration?: string;
        breakupDate?: string;
        breakupReason?: string;
        emotionalStage?: string;
        tags?: string[];
        isVisibleToMatches?: boolean;
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        duration: string | null;
        breakupDate: Date | null;
        breakupReason: string | null;
        emotionalStage: string | null;
        tags: string[];
        isVisibleToMatches: boolean;
    }>;
}
