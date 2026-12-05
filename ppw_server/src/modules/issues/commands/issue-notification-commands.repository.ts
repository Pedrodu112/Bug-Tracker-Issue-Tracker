import { NewIssueNotification } from '../../../issues/domain/issue-notification';

export const ISSUE_NOTIFICATION_COMMANDS_REPOSITORY = Symbol('ISSUE_NOTIFICATION_COMMANDS_REPOSITORY');

/** Porta de persistência de notificações; usada pelos handlers/observers de escrita. */
export interface IssueNotificationCommandsRepository {
  createMany(notifications: NewIssueNotification[]): Promise<void>;
}
