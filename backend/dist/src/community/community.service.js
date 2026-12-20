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
exports.CommunityService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const notifications_service_1 = require("../notifications/notifications.service");
const prisma_service_1 = require("../prisma/prisma.service");
let CommunityService = class CommunityService {
    prisma;
    notifications;
    constructor(prisma, notifications) {
        this.prisma = prisma;
        this.notifications = notifications;
    }
    async createPost(authorId, topic, content, isAnonymous = true, visibility = client_1.PostVisibility.PUBLIC, imageUrl) {
        return this.prisma.post.create({
            data: { authorId, topic, content, isAnonymous, visibility, imageUrl },
        });
    }
    async getFeed(userId, topic) {
        const posts = await this.prisma.post.findMany({
            where: topic ? { topic } : undefined,
            orderBy: { createdAt: 'desc' },
            take: 30,
            include: {
                author: { select: { id: true, profile: { select: { displayName: true } } } },
                _count: { select: { comments: true, likes: true } },
                likes: { where: { userId }, select: { id: true } },
                savedBy: { where: { userId }, select: { id: true } },
            },
        });
        return posts.map((post) => ({
            id: post.id,
            authorId: post.isAnonymous ? null : post.authorId,
            topic: post.topic,
            content: post.content,
            imageUrl: post.imageUrl,
            isAnonymous: post.isAnonymous,
            authorDisplayName: post.isAnonymous ? 'Anonymous' : post.author.profile?.displayName ?? 'Member',
            commentCount: post._count.comments,
            likesCount: post._count.likes,
            likedByMe: post.likes.length > 0,
            savedByMe: post.savedBy.length > 0,
            createdAt: post.createdAt,
        }));
    }
    async toggleLike(postId, userId) {
        const existing = await this.prisma.postLike.findUnique({
            where: { postId_userId: { postId, userId } },
        });
        if (existing) {
            await this.prisma.postLike.delete({ where: { id: existing.id } });
            return { liked: false };
        }
        await this.prisma.postLike.create({ data: { postId, userId } });
        const post = await this.prisma.post.findUnique({ where: { id: postId } });
        if (post && post.authorId !== userId) {
            const actor = await this.prisma.profile.findUnique({
                where: { userId },
                select: { displayName: true },
            });
            await this.notifications.create(post.authorId, 'POST_LIKE', `${actor?.displayName ?? 'Someone'} supported your post.`, `/community#post-${postId}`);
        }
        return { liked: true };
    }
    async toggleSave(postId, userId) {
        const existing = await this.prisma.savedPost.findUnique({
            where: { postId_userId: { postId, userId } },
        });
        if (existing) {
            await this.prisma.savedPost.delete({ where: { id: existing.id } });
            return { saved: false };
        }
        await this.prisma.savedPost.create({ data: { postId, userId } });
        return { saved: true };
    }
    async getSavedPosts(userId) {
        const saved = await this.prisma.savedPost.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            include: {
                post: {
                    include: {
                        author: { select: { id: true, profile: { select: { displayName: true } } } },
                        _count: { select: { comments: true, likes: true } },
                    },
                },
            },
        });
        return saved.map(({ post }) => ({
            id: post.id,
            topic: post.topic,
            content: post.content,
            imageUrl: post.imageUrl,
            isAnonymous: post.isAnonymous,
            authorDisplayName: post.isAnonymous ? 'Anonymous' : post.author.profile?.displayName ?? 'Member',
            commentCount: post._count.comments,
            likesCount: post._count.likes,
            createdAt: post.createdAt,
        }));
    }
    async getLikedPosts(userId) {
        const liked = await this.prisma.postLike.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            include: {
                post: {
                    include: {
                        author: { select: { id: true, profile: { select: { displayName: true } } } },
                        _count: { select: { comments: true, likes: true } },
                    },
                },
            },
        });
        return liked.map(({ post }) => ({
            id: post.id,
            topic: post.topic,
            content: post.content,
            imageUrl: post.imageUrl,
            isAnonymous: post.isAnonymous,
            authorDisplayName: post.isAnonymous ? 'Anonymous' : post.author.profile?.displayName ?? 'Member',
            commentCount: post._count.comments,
            likesCount: post._count.likes,
            createdAt: post.createdAt,
        }));
    }
    async addComment(postId, authorId, content, isAnonymous = true) {
        const comment = await this.prisma.comment.create({
            data: { postId, authorId, content, isAnonymous },
        });
        const post = await this.prisma.post.findUnique({ where: { id: postId } });
        if (post && post.authorId !== authorId) {
            const actor = await this.prisma.profile.findUnique({
                where: { userId: authorId },
                select: { displayName: true },
            });
            await this.notifications.create(post.authorId, 'POST_COMMENT', `${actor?.displayName ?? 'Someone'} replied to your post.`, `/community#post-${postId}`);
        }
        return comment;
    }
    async getPostById(postId, userId) {
        const post = await this.prisma.post.findUnique({
            where: { id: postId },
            include: {
                author: { select: { id: true, profile: { select: { displayName: true } } } },
                _count: { select: { comments: true, likes: true } },
                likes: { where: { userId }, select: { id: true } },
                savedBy: { where: { userId }, select: { id: true } },
            },
        });
        if (!post)
            throw new common_1.NotFoundException('Post not found.');
        return {
            id: post.id,
            authorId: post.isAnonymous ? null : post.authorId,
            topic: post.topic,
            content: post.content,
            imageUrl: post.imageUrl,
            isAnonymous: post.isAnonymous,
            authorDisplayName: post.isAnonymous ? 'Anonymous' : post.author.profile?.displayName ?? 'Member',
            commentCount: post._count.comments,
            likesCount: post._count.likes,
            likedByMe: post.likes.length > 0,
            savedByMe: post.savedBy.length > 0,
            createdAt: post.createdAt,
        };
    }
    async deletePost(postId, userId) {
        const post = await this.prisma.post.findUnique({ where: { id: postId } });
        if (!post)
            throw new common_1.NotFoundException('Post not found.');
        if (post.authorId !== userId)
            throw new common_1.ForbiddenException('Not authorized.');
        await this.prisma.post.delete({ where: { id: postId } });
        return { deleted: true };
    }
    async updatePost(postId, userId, content, topic) {
        const post = await this.prisma.post.findUnique({ where: { id: postId } });
        if (!post)
            throw new common_1.NotFoundException('Post not found.');
        if (post.authorId !== userId)
            throw new common_1.ForbiddenException('Not authorized.');
        return this.prisma.post.update({
            where: { id: postId },
            data: { content, ...(topic ? { topic } : {}) },
        });
    }
    async deleteComment(commentId, userId) {
        const comment = await this.prisma.comment.findUnique({
            where: { id: commentId },
            include: { post: { select: { authorId: true } } },
        });
        if (!comment)
            throw new common_1.NotFoundException('Comment not found.');
        if (comment.authorId !== userId && comment.post.authorId !== userId) {
            throw new common_1.ForbiddenException('Not authorized to delete this comment.');
        }
        await this.prisma.comment.delete({ where: { id: commentId } });
        return { deleted: true };
    }
    async getComments(postId) {
        const comments = await this.prisma.comment.findMany({
            where: { postId },
            orderBy: { createdAt: 'asc' },
            include: {
                author: { select: { profile: { select: { displayName: true } } } },
            },
        });
        return comments.map((c) => ({
            id: c.id,
            content: c.content,
            authorDisplayName: c.isAnonymous ? 'Anonymous' : c.author.profile?.displayName ?? 'Member',
            createdAt: c.createdAt,
        }));
    }
};
exports.CommunityService = CommunityService;
exports.CommunityService = CommunityService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_service_1.NotificationsService])
], CommunityService);
//# sourceMappingURL=community.service.js.map