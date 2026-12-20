import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ConnectionStatus } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async sendConnectionRequest(senderId: string, receiverId: string, message?: string) {
    if (senderId === receiverId) {
      throw new BadRequestException('Cannot connect with yourself.');
    }

    const blocked = await this.prisma.block.findFirst({
      where: {
        OR: [
          { blockerId: senderId, blockedId: receiverId },
          { blockerId: receiverId, blockedId: senderId },
        ],
      },
    });
    if (blocked) {
      throw new ForbiddenException('Cannot connect with this user.');
    }

    const conn = await this.prisma.connection.upsert({
      where: { senderId_receiverId: { senderId, receiverId } },
      update: { message, status: ConnectionStatus.PENDING },
      create: { senderId, receiverId, message },
    });

    const senderProfile = await this.prisma.profile.findUnique({
      where: { userId: senderId },
      select: { displayName: true },
    });
    const senderName = senderProfile?.displayName ?? 'Someone';

    await this.notifications.create(
      receiverId,
      'CONNECTION_REQUEST',
      `${senderName} sent you a connection request.`,
      `/profile/${senderId}`,
    );

    return conn;
  }

  async removeConnection(userId: string, targetUserId: string) {
    await this.prisma.connection.deleteMany({
      where: {
        OR: [
          { senderId: userId, receiverId: targetUserId },
          { senderId: targetUserId, receiverId: userId },
        ],
      },
    });
    return { removed: true };
  }

  async respondToConnection(userId: string, connectionId: string, accept: boolean) {
    const conn = await this.prisma.connection.findUnique({ where: { id: connectionId } });
    if (!conn) throw new NotFoundException('Connection request not found.');
    if (conn.receiverId !== userId) throw new ForbiddenException('Not authorized.');

    const updated = await this.prisma.connection.update({
      where: { id: connectionId },
      data: { status: accept ? ConnectionStatus.ACCEPTED : ConnectionStatus.DECLINED },
    });

    if (accept) {
      const existingConv = await this.prisma.conversation.findFirst({
        where: {
          AND: [
            { members: { some: { userId: conn.senderId } } },
            { members: { some: { userId: conn.receiverId } } },
          ],
        },
      });

      if (!existingConv) {
        await this.prisma.conversation.create({
          data: {
            members: {
              create: [{ userId: conn.senderId }, { userId: conn.receiverId }],
            },
          },
        });
      }

      const accepterProfile = await this.prisma.profile.findUnique({
        where: { userId },
        select: { displayName: true },
      });
      const accepterName = accepterProfile?.displayName ?? 'Someone';

      await this.notifications.create(
        conn.senderId,
        'CONNECTION_ACCEPTED',
        `${accepterName} accepted your connection request! You can now chat.`,
        `/profile/${userId}`,
      );
    }

    return updated;
  }

  async getPendingRequests(userId: string) {
    return this.prisma.connection.findMany({
      where: { receiverId: userId, status: ConnectionStatus.PENDING },
      include: {
        sender: { select: { id: true, profile: { select: { displayName: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSentRequests(userId: string) {
    return this.prisma.connection.findMany({
      where: { senderId: userId },
      select: {
        id: true,
        receiverId: true,
        status: true,
        createdAt: true,
        receiver: { select: { id: true, profile: { select: { displayName: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getConversations(userId: string) {
    return this.prisma.conversation.findMany({
      where: { members: { some: { userId } } },
      include: {
        members: {
          where: { userId: { not: userId } },
          include: { user: { select: { id: true, profile: { select: { displayName: true } } } } },
        },
        messages: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
  }

  async getMessages(userId: string, conversationId: string) {
    const member = await this.prisma.conversationMember.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });
    if (!member) throw new ForbiddenException('Not a member of this conversation.');

    return this.prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      take: 100,
    });
  }

  async saveMessage(
    userId: string,
    conversationId: string,
    content: string,
    imageUrl?: string,
    replyToText?: string,
  ) {
    const member = await this.prisma.conversationMember.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });
    if (!member) throw new ForbiddenException('Not a member of this conversation.');

    const otherMember = await this.prisma.conversationMember.findFirst({
      where: { conversationId, userId: { not: userId } },
    });
    if (otherMember) {
      const blocked = await this.prisma.block.findFirst({
        where: {
          OR: [
            { blockerId: userId, blockedId: otherMember.userId },
            { blockerId: otherMember.userId, blockedId: userId },
          ],
        },
      });
      if (blocked) {
        throw new ForbiddenException('You cannot message this user.');
      }
    }

    return this.prisma.message.create({
      data: { conversationId, senderId: userId, content, imageUrl, replyToText },
    });
  }

  async getUnreadCount(userId: string) {
    const count = await this.prisma.message.count({
      where: {
        senderId: { not: userId },
        isRead: false,
        conversation: { members: { some: { userId } } },
      },
    });
    return { count };
  }

  async markConversationRead(userId: string, conversationId: string) {
    await this.prisma.message.updateMany({
      where: {
        conversationId,
        senderId: { not: userId },
        isRead: false,
      },
      data: { isRead: true },
    });
    return { ok: true };
  }

  async upsertNote(userId: string, content: string) {
    return this.prisma.note.upsert({
      where: { userId },
      update: { content, createdAt: new Date() },
      create: { userId, content },
    });
  }

  async getNotes() {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const notes = await this.prisma.note.findMany({
      where: { createdAt: { gte: since } },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    const profiles = await this.prisma.profile.findMany({
      where: { userId: { in: notes.map((n) => n.userId) } },
      select: { userId: true, displayName: true, avatarUrl: true },
    });
    const map = new Map(profiles.map((p) => [p.userId, p]));
    return notes.map((n) => ({
      id: n.id,
      userId: n.userId,
      content: n.content,
      displayName: map.get(n.userId)?.displayName ?? 'Member',
      avatarUrl: map.get(n.userId)?.avatarUrl ?? null,
    }));
  }
}
