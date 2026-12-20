import { ConnectionMode } from '@prisma/client';
import { ProfileService } from './profile.service';
declare class UpdateProfileDto {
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
}
declare class UpdateBreakupProfileDto {
    duration?: string;
    breakupDate?: string;
    breakupReason?: string;
    emotionalStage?: string;
    tags?: string[];
    isVisibleToMatches?: boolean;
}
export declare class ProfileController {
    private readonly profileService;
    constructor(profileService: ProfileService);
    getMe(req: {
        user: {
            userId: string;
        };
    }): Promise<{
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
    getPublicProfile(req: {
        user: {
            userId: string;
        };
    }, targetUserId: string): Promise<{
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
    updateProfile(req: {
        user: {
            userId: string;
        };
    }, dto: UpdateProfileDto): Promise<{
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
    uploadAvatar(req: {
        user: {
            userId: string;
        };
    }, file: {
        filename: string;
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
    updateBreakupProfile(req: {
        user: {
            userId: string;
        };
    }, dto: UpdateBreakupProfileDto): Promise<{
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
export {};
