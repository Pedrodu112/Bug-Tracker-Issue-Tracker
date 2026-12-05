import { IssuePriority, IssueStatus, IssueType } from './issue';

/** Projeção usada pelo dashboard/listagem e cache do frontend; não é entidade ORM. */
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

/** Projeção usada pela tela de detalhes. */
export type IssueDetailsReadDto = IssueSummaryReadDto;
export type IssueReadDto = IssueSummaryReadDto;
