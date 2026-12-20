import { Body, Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ChatService } from './chat.service';

class ConnectDto {
  @IsOptional() @IsString() message?: string;
}

class RespondDto {
  @IsBoolean() accept!: boolean;
}

@UseGuards(JwtAuthGuard)
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('connect/:receiverId')
  sendRequest(
    @Req() req: { user: { userId: string } },
    @Param('receiverId') receiverId: string,
    @Body() dto: ConnectDto,
  ) {
    return this.chatService.sendConnectionRequest(req.user.userId, receiverId, dto.message);
  }

  @Delete('connect/:targetUserId')
  removeConnection(
    @Req() req: { user: { userId: string } },
    @Param('targetUserId') targetUserId: string,
  ) {
    return this.chatService.removeConnection(req.user.userId, targetUserId);
  }

  @Post('connections/:connectionId/respond')
  respond(
    @Req() req: { user: { userId: string } },
    @Param('connectionId') connectionId: string,
    @Body() dto: RespondDto,
  ) {
    return this.chatService.respondToConnection(req.user.userId, connectionId, dto.accept);
  }

  @Get('connections/pending')
  getPending(@Req() req: { user: { userId: string } }) {
    return this.chatService.getPendingRequests(req.user.userId);
  }

  @Get('connections/sent')
  getSent(@Req() req: { user: { userId: string } }) {
    return this.chatService.getSentRequests(req.user.userId);
  }

  @Get('conversations')
  getConversations(@Req() req: { user: { userId: string } }) {
    return this.chatService.getConversations(req.user.userId);
  }

  @Get('conversations/:conversationId/messages')
  getMessages(
    @Req() req: { user: { userId: string } },
    @Param('conversationId') conversationId: string,
  ) {
    return this.chatService.getMessages(req.user.userId, conversationId);
  }

  @Get('unread-count')
  getUnreadCount(@Req() req: { user: { userId: string } }) {
    return this.chatService.getUnreadCount(req.user.userId);
  }

  @Post('conversations/:conversationId/read')
  markRead(
    @Req() req: { user: { userId: string } },
    @Param('conversationId') conversationId: string,
  ) {
    return this.chatService.markConversationRead(req.user.userId, conversationId);
  }

  @Get('notes')
  getNotes() {
    return this.chatService.getNotes();
  }

  @Post('notes')
  upsertNote(@Req() req: { user: { userId: string } }, @Body() body: { content: string }) {
    return this.chatService.upsertNote(req.user.userId, body.content);
  }
}
