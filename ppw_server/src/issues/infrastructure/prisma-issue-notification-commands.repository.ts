import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { NewIssueNotification } from '../domain/issue-notification';
import { IssueNotificationCommandsRepository } from '../../modules/issues/commands/issue-notification-commands.repository';

/** Adaptador exclusivo de escrita para notificações. */
@Injectable()
export class PrismaIssueNotificationCommandsRepository
  implements IssueNotificationCommandsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createMany(items: NewIssueNotification[]): Promise<void> {
    if (items.length === 0) return;
    await this.prisma.$transaction(
      items.map((item) => this.prisma.issueNotification.create({ data: item })),
    );
  }
}
