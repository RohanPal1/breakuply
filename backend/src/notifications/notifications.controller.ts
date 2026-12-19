import { Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { NotificationsService } from './notifications.service';

@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  getMine(@Req() req: { user: { userId: string } }) {
    return this.notificationsService.getMyNotifications(req.user.userId);
  }

  @Post('read-all')
  markAllRead(@Req() req: { user: { userId: string } }) {
    return this.notificationsService.markAllRead(req.user.userId);
  }

  @Post('reengage')
  reengage() {
    return this.notificationsService.reengageInactiveUsers(3);
  }
}
