import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PostVisibility } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CommunityService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async createPost(
    authorId: string,
    topic: string,
    content: string,
    isAnonymous = true,
    visibility: PostVisibility = PostVisibility.PUBLIC,
    imageUrl?: string,
  ) {
    return this.prisma.post.create({
      data: { authorId, topic, content, isAnonymous, visibility, imageUrl },
    });
  }

  async getFeed(userId: string, topic?: string) {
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

  async toggleLike(postId: string, userId: string) {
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
      await this.notifications.create(
        post.authorId,
        'POST_LIKE',
        `${actor?.displayName ?? 'Someone'} supported your post.`,
        `/community#post-${postId}`,
      );
    }
    return { liked: true };
  }

  async toggleSave(postId: string, userId: string) {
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

  async getSavedPosts(userId: string) {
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

  async getLikedPosts(userId: string) {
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

  async addComment(postId: string, authorId: string, content: string, isAnonymous = true) {
    const comment = await this.prisma.comment.create({
      data: { postId, authorId, content, isAnonymous },
    });
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (post && post.authorId !== authorId) {
      const actor = await this.prisma.profile.findUnique({
        where: { userId: authorId },
        select: { displayName: true },
      });
      await this.notifications.create(
        post.authorId,
        'POST_COMMENT',
        `${actor?.displayName ?? 'Someone'} replied to your post.`,
        `/community#post-${postId}`,
      );
    }
    return comment;
  }

  async getPostById(postId: string, userId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      include: {
        author: { select: { id: true, profile: { select: { displayName: true } } } },
        _count: { select: { comments: true, likes: true } },
        likes: { where: { userId }, select: { id: true } },
        savedBy: { where: { userId }, select: { id: true } },
      },
    });
    if (!post) throw new NotFoundException('Post not found.');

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

  async deletePost(postId: string, userId: string) {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Post not found.');
    if (post.authorId !== userId) throw new ForbiddenException('Not authorized.');
    await this.prisma.post.delete({ where: { id: postId } });
    return { deleted: true };
  }

  async updatePost(postId: string, userId: string, content: string, topic?: string) {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Post not found.');
    if (post.authorId !== userId) throw new ForbiddenException('Not authorized.');
    return this.prisma.post.update({
      where: { id: postId },
      data: { content, ...(topic ? { topic } : {}) },
    });
  }

  async deleteComment(commentId: string, userId: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
      include: { post: { select: { authorId: true } } },
    });
    if (!comment) throw new NotFoundException('Comment not found.');
    if (comment.authorId !== userId && comment.post.authorId !== userId) {
      throw new ForbiddenException('Not authorized to delete this comment.');
    }
    await this.prisma.comment.delete({ where: { id: commentId } });
    return { deleted: true };
  }

  async getComments(postId: string) {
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
}
