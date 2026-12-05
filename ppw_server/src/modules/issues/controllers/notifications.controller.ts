import { Controller, Get, Param } from '@nestjs/common';
import { ListIssueNotificationsHandler } from '../queries/handlers/list-issue-notifications.handler';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly listNotifications: ListIssueNotificationsHandler) {}

  @Get(':recipientId')
  findByRecipient(@Param('recipientId') recipientId: string) {
    return this.listNotifications.execute({ recipientId });
  }
}
