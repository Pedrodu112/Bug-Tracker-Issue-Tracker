import {
  IssueDetailsReadDto, IssueHistoryReadDto, IssueSummaryReadDto,
} from '../dtos/issue-read.dto';

export const ISSUE_QUERIES_REPOSITORY = Symbol('ISSUE_QUERIES_REPOSITORY');

/** Porta exclusivamente de leitura. Seus métodos retornam projeções, nunca entidades ORM. */
export interface IssueQueriesRepository {
  listSummaries(): Promise<IssueSummaryReadDto[]>;
  findDetailsById(id: number): Promise<IssueDetailsReadDto | undefined>;
  findHistoryByIssueId(issueId: number): Promise<IssueHistoryReadDto[]>;
  listAuditLog(): Promise<IssueHistoryReadDto[]>;
}
