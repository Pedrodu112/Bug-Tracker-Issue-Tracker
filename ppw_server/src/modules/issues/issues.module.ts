import { Module } from '@nestjs/common';
import { ProjectsModule } from '../../projects/projects.module';
import { IssueEventBus } from '../../issues/application/events/issue-event-bus';
import { IssueNotificationObserver } from '../../issues/application/events/issue-notification.observer';
import { ISSUE_EVENT_PUBLISHER } from '../../issues/domain/issue-event';
import { PrismaIssueCommandsRepository } from '../../issues/infrastructure/prisma-issue-commands.repository';
import { PrismaIssueQueriesRepository } from '../../issues/infrastructure/prisma-issue-queries.repository';
import { PrismaIssueNotificationCommandsRepository } from '../../issues/infrastructure/prisma-issue-notification-commands.repository';
import { PrismaIssueNotificationQueriesRepository } from '../../issues/infrastructure/prisma-issue-notification-queries.repository';
import { ISSUE_NOTIFICATION_COMMANDS_REPOSITORY } from './commands/issue-notification-commands.repository';
import { ISSUE_NOTIFICATION_QUERIES_REPOSITORY } from './queries/issue-notification-queries.repository';
import { ListIssueNotificationsHandler } from './queries/handlers/list-issue-notifications.handler';
import { ISSUE_COMMANDS_REPOSITORY } from './commands/issue-commands.repository';
import { ISSUE_QUERIES_REPOSITORY } from './queries/issue-queries.repository';
import { CreateIssueHandler } from './commands/handlers/create-issue.handler';
import { UpdateIssueDetailsHandler } from './commands/handlers/update-issue-details.handler';
import { TransitionIssueStatusHandler } from './commands/handlers/transition-issue-status.handler';
import { DeleteIssueHandler } from './commands/handlers/delete-issue.handler';
import { ListIssuesSummaryHandler } from './queries/handlers/list-issues-summary.handler';
import { GetIssueByIdHandler } from './queries/handlers/get-issue-by-id.handler';
import { GetIssueHistoryHandler } from './queries/handlers/get-issue-history.handler';
import { GetIssueSlaHandler } from './queries/handlers/get-issue-sla.handler';
import { ListIssuesAuditHandler } from './queries/handlers/list-issues-audit.handler';
import { GetAvailableIssueActionsHandler } from './queries/handlers/get-available-issue-actions.handler';
import { IssuesController } from './controllers/issues.controller';
import { NotificationsController } from './controllers/notifications.controller';

@Module({
  imports: [ProjectsModule],
  controllers: [IssuesController, NotificationsController],
  providers: [
    CreateIssueHandler,
    UpdateIssueDetailsHandler,
    TransitionIssueStatusHandler,
    DeleteIssueHandler,
    ListIssuesSummaryHandler,
    GetIssueByIdHandler,
    GetIssueHistoryHandler,
    GetIssueSlaHandler,
    ListIssuesAuditHandler,
    GetAvailableIssueActionsHandler,
    PrismaIssueCommandsRepository,
    { provide: ISSUE_COMMANDS_REPOSITORY, useExisting: PrismaIssueCommandsRepository },
    PrismaIssueQueriesRepository,
    { provide: ISSUE_QUERIES_REPOSITORY, useExisting: PrismaIssueQueriesRepository },
    PrismaIssueNotificationCommandsRepository,
    {
      provide: ISSUE_NOTIFICATION_COMMANDS_REPOSITORY,
      useExisting: PrismaIssueNotificationCommandsRepository,
    },
    PrismaIssueNotificationQueriesRepository,
    {
      provide: ISSUE_NOTIFICATION_QUERIES_REPOSITORY,
      useExisting: PrismaIssueNotificationQueriesRepository,
    },
    IssueEventBus,
    { provide: ISSUE_EVENT_PUBLISHER, useExisting: IssueEventBus },
    IssueNotificationObserver,
    ListIssueNotificationsHandler,
  ],
})
export class IssuesModule {}
