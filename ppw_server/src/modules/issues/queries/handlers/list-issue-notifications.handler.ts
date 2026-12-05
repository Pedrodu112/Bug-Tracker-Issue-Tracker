import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { IssueNotificationReadDto } from '../../dtos/issue-read.dto';
import { ISSUE_NOTIFICATION_QUERIES_REPOSITORY, IssueNotificationQueriesRepository } from '../issue-notification-queries.repository';
import { ListIssueNotificationsQuery } from '../list-issue-notifications.query';

@Injectable()
export class ListIssueNotificationsHandler {
  constructor(
    @Inject(ISSUE_NOTIFICATION_QUERIES_REPOSITORY)
    private readonly queries: IssueNotificationQueriesRepository,
  ) {}

  execute(query: ListIssueNotificationsQuery): Promise<IssueNotificationReadDto[]> {
    const normalized = query.recipientId.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9._-]{0,39}$/.test(normalized)) {
      throw new BadRequestException('Identificador de destinatário inválido.');
    }
    return this.queries.findByRecipient(normalized);
  }
}
