import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { NewIssueNotification } from '../domain/issue-notification';
import { IssueNotificationReadDto } from '../../modules/issues/dtos/issue-read.dto';
import { IssueNotificationCommandsRepository } from '../../modules/issues/commands/issue-notification-commands.repository';
import { IssueNotificationQueriesRepository } from '../../modules/issues/queries/issue-notification-queries.repository';

@Injectable()
export class PrismaIssueNotificationsRepository
  implements IssueNotificationCommandsRepository, IssueNotificationQueriesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createMany(items: NewIssueNotification[]): Promise<void> {
    if (items.length === 0) return;
    await this.prisma.$transaction(
      items.map((item) => this.prisma.issueNotification.create({ data: item })),
    );
  }

  async findByRecipient(recipientId: string): Promise<IssueNotificationReadDto[]> {
    const records = await this.prisma.issueNotification.findMany({
      where: { recipientId },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: { id: true, recipientId: true, issueId: true, type: true, message: true, createdAt: true, read: true },
    });
    return records.map((record) => this.toReadDto(record));
  }

  private toReadDto(record: {
    id: number;
    recipientId: string;
    issueId: number;
    type: IssueNotificationReadDto['type'];
    message: string;
    createdAt: Date;
    read: boolean;
  }): IssueNotificationReadDto {
    return {
      id: record.id,
      recipientId: record.recipientId,
      issueId: record.issueId,
      type: record.type,
      message: record.message,
      createdAt: record.createdAt.toISOString(),
      read: record.read,
    };
  }
}
