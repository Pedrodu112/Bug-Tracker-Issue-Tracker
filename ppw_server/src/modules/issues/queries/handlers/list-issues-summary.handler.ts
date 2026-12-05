import { Inject, Injectable } from '@nestjs/common';
import { IssueSummaryReadDto } from '../../dtos/issue-read.dto';
import { ISSUE_QUERIES_REPOSITORY, IssueQueriesRepository } from '../issue-queries.repository';
import { ListIssuesSummaryQuery } from '../list-issues-summary.query';

@Injectable()
export class ListIssuesSummaryHandler {
  constructor(@Inject(ISSUE_QUERIES_REPOSITORY) private readonly queries: IssueQueriesRepository) {}

  execute(query: ListIssuesSummaryQuery = {}): Promise<IssueSummaryReadDto[]> {
    // O contrato está preparado para filtros futuros; a listagem atual não possui parâmetros.
    void query;
    return this.queries.listSummaries();
  }
}
