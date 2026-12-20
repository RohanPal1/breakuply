import { PostVisibility } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
export declare class CommunityService {
    private readonly prisma;
    private readonly notifications;
    constructor(prisma: PrismaService, notifications: NotificationsService);
    createPost(authorId: string, topic: string, content: string, isAnonymous?: boolean, visibility?: PostVisibility, imageUrl?: string): Promise<{
        id: string;
        topic: string;
        content: string;
        imageUrl: string | null;
        isAnonymous: boolean;
        visibility: import("@prisma/client").$Enums.PostVisibility;
        createdAt: Date;
        updatedAt: Date;
        authorId: string;
    }>;
    getFeed(userId: string, topic?: string): Promise<{
        id: string;
        authorId: string | null;
        topic: string;
        content: string;
        imageUrl: string | null;
        isAnonymous: boolean;
        authorDisplayName: string;
        commentCount: number;
        likesCount: number;
        likedByMe: boolean;
        savedByMe: boolean;
        createdAt: Date;
    }[]>;
    toggleLike(postId: string, userId: string): Promise<{
        liked: boolean;
    }>;
    toggleSave(postId: string, userId: string): Promise<{
        saved: boolean;
    }>;
    getSavedPosts(userId: string): Promise<{
        id: string;
        topic: string;
        content: string;
        imageUrl: string | null;
        isAnonymous: boolean;
        authorDisplayName: string;
        commentCount: number;
        likesCount: number;
        createdAt: Date;
    }[]>;
    getLikedPosts(userId: string): Promise<{
        id: string;
        topic: string;
        content: string;
        imageUrl: string | null;
        isAnonymous: boolean;
        authorDisplayName: string;
        commentCount: number;
        likesCount: number;
        createdAt: Date;
    }[]>;
    addComment(postId: string, authorId: string, content: string, isAnonymous?: boolean): Promise<{
        id: string;
        content: string;
        isAnonymous: boolean;
        createdAt: Date;
        authorId: string;
        postId: string;
    }>;
    getPostById(postId: string, userId: string): Promise<{
        id: string;
        authorId: string | null;
        topic: string;
        content: string;
        imageUrl: string | null;
        isAnonymous: boolean;
        authorDisplayName: string;
        commentCount: number;
        likesCount: number;
        likedByMe: boolean;
        savedByMe: boolean;
        createdAt: Date;
    }>;
    deletePost(postId: string, userId: string): Promise<{
        deleted: boolean;
    }>;
    updatePost(postId: string, userId: string, content: string, topic?: string): Promise<{
        id: string;
        topic: string;
        content: string;
        imageUrl: string | null;
        isAnonymous: boolean;
        visibility: import("@prisma/client").$Enums.PostVisibility;
        createdAt: Date;
        updatedAt: Date;
        authorId: string;
    }>;
    deleteComment(commentId: string, userId: string): Promise<{
        deleted: boolean;
    }>;
    getComments(postId: string): Promise<{
        id: string;
        content: string;
        authorDisplayName: string;
        createdAt: Date;
    }[]>;
}
