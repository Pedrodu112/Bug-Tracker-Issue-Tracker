import { Injectable } from '@nestjs/common';
import { NewIssueNotification } from '../domain/issue-notification';
import { IssueNotificationReadDto } from '../../modules/issues/dtos/issue-read.dto';
import { IssueNotificationCommandsRepository } from '../../modules/issues/commands/issue-notification-commands.repository';
import { IssueNotificationQueriesRepository } from '../../modules/issues/queries/issue-notification-queries.repository';

@Injectable()
export class InMemoryIssueNotificationsRepository
  implements IssueNotificationCommandsRepository, IssueNotificationQueriesRepository {
  private notifications: IssueNotificationReadDto[] = [];
  private nextId = 1;

  async createMany(items: NewIssueNotification[]): Promise<void> {
    const created = items.map((item) => ({
      ...item,
      id: this.nextId++,
      createdAt: new Date().toISOString(),
      read: false,
    }));
    this.notifications.push(...created);
  }

  async findByRecipient(recipientId: string): Promise<IssueNotificationReadDto[]> {
    return this.notifications
      .filter((notification) => notification.recipientId === recipientId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id)
      .map((notification) => ({ ...notification }));
  }
}
