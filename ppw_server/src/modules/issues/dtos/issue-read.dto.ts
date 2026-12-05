import { IssuePriority, IssueStatus, IssueType } from '../../../issues/domain/issue';
import { IssueAction, IssueRole } from '../../../issues/domain/issue-transition';
import { IssueSlaReport } from '../../../issues/domain/issue-sla';

export interface IssueSummaryReadDto {
  id: number;
  version: number;
  projectId: number;
  title: string;
  description: string;
  type: IssueType;
  priority: IssuePriority;
  status: IssueStatus;
  assignee: string;
  acceptanceCriteria?: string;
  createdAt: string;
  updatedAt: string;
}

export type IssueDetailsReadDto = IssueSummaryReadDto;
export type IssueSlaReadDto = IssueSlaReport;

export interface AvailableIssueActionReadDto {
  action: IssueAction;
  label: string;
  targetStatus: IssueStatus;
  requiresJustification: boolean;
}

export interface IssueHistoryReadDto {
  id: number;
  issueId: number;
  issueTitle?: string;
  action: IssueAction;
  previousStatus: IssueStatus;
  newStatus: IssueStatus;
  actorId: string;
  actorRole: IssueRole;
  justification: string;
  timestamp: string;
  version: number;
}

export interface IssueNotificationReadDto {
  id: number;
  recipientId: string;
  issueId: number;
  type: 'MENTION' | 'STATUS_CHANGED' | 'ASSIGNED';
  message: string;
  createdAt: string;
  read: boolean;
}
