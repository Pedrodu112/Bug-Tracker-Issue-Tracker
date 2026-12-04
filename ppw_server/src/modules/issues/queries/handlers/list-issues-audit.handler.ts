import { Inject, Injectable } from '@nestjs/common';
import { IssueHistoryReadDto } from '../../dtos/issue-read.dto';
import { ISSUE_QUERIES_REPOSITORY, IssueQueriesRepository } from '../issue-queries.repository';
import { ListIssuesAuditQuery } from '../list-issues-audit.query';

@Injectable()
export class ListIssuesAuditHandler {
  constructor(@Inject(ISSUE_QUERIES_REPOSITORY) private readonly queries: IssueQueriesRepository) {}

  execute(_query: ListIssuesAuditQuery = {}): Promise<IssueHistoryReadDto[]> {
    return this.queries.listAuditLog();
  }
}
