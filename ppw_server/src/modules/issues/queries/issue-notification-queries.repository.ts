import { IssueNotificationReadDto } from '../dtos/issue-read.dto';

export const ISSUE_NOTIFICATION_QUERIES_REPOSITORY = Symbol('ISSUE_NOTIFICATION_QUERIES_REPOSITORY');

/** Porta somente de leitura para a caixa de notificações. */
export interface IssueNotificationQueriesRepository {
  findByRecipient(recipientId: string): Promise<IssueNotificationReadDto[]>;
}
