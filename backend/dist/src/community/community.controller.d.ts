import { PostVisibility } from '@prisma/client';
import { UploadService } from '../common/upload.service';
import { CommunityService } from './community.service';
declare class CreatePostDto {
    topic: string;
    content: string;
    isAnonymous?: boolean;
    visibility?: PostVisibility;
    imageUrl?: string;
}
declare class CreateCommentDto {
    content: string;
    isAnonymous?: boolean;
}
export declare class CommunityController {
    private readonly communityService;
    private readonly uploadService;
    constructor(communityService: CommunityService, uploadService: UploadService);
    uploadImage(file: {
        originalname: string;
        mimetype: string;
        buffer: Buffer;
    }): Promise<{
        imageUrl: string;
    }>;
    createPost(req: {
        user: {
            userId: string;
        };
    }, dto: CreatePostDto): Promise<{
        topic: string;
        content: string;
        isAnonymous: boolean;
        visibility: import("@prisma/client").$Enums.PostVisibility;
        imageUrl: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        authorId: string;
    }>;
    getFeed(req: {
        user: {
            userId: string;
        };
    }, topic?: string): Promise<{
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
    toggleLike(postId: string, req: {
        user: {
            userId: string;
        };
    }): Promise<{
        liked: boolean;
    }>;
    toggleSave(postId: string, req: {
        user: {
            userId: string;
        };
    }): Promise<{
        saved: boolean;
    }>;
    getSaved(req: {
        user: {
            userId: string;
        };
    }): Promise<{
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
    addComment(postId: string, req: {
        user: {
            userId: string;
        };
    }, dto: CreateCommentDto): Promise<{
        content: string;
        isAnonymous: boolean;
        id: string;
        createdAt: Date;
        authorId: string;
        postId: string;
    }>;
    getComments(postId: string): Promise<{
        id: string;
        content: string;
        authorDisplayName: string;
        createdAt: Date;
    }[]>;
    deletePost(postId: string, req: {
        user: {
            userId: string;
        };
    }): Promise<{
        deleted: boolean;
    }>;
}
export {};
