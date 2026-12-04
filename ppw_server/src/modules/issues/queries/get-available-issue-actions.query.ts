import { IssueRole } from '../../../issues/domain/issue-transition';

export interface GetAvailableIssueActionsQuery {
  readonly issueId: number;
  readonly actorRole: string | IssueRole;
}
