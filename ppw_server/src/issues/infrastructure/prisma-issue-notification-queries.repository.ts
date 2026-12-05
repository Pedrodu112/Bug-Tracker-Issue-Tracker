import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { IssueNotificationReadDto } from '../../modules/issues/dtos/issue-read.dto';
import { IssueNotificationQueriesRepository } from '../../modules/issues/queries/issue-notification-queries.repository';

/** Adaptador exclusivo de leitura para notificações. */
@Injectable()
export class PrismaIssueNotificationQueriesRepository
  implements IssueNotificationQueriesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByRecipient(recipientId: string): Promise<IssueNotificationReadDto[]> {
    const records = await this.prisma.issueNotification.findMany({
      where: { recipientId },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: {
        id: true,
        recipientId: true,
        issueId: true,
        type: true,
        message: true,
        createdAt: true,
        read: true,
      },
    });

    return records.map((record) => ({
      id: record.id,
      recipientId: record.recipientId,
      issueId: record.issueId,
      type: record.type,
      message: record.message,
      createdAt: record.createdAt.toISOString(),
      read: record.read,
    }));
  }
}
