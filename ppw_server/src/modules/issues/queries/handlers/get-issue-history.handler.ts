import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IssueHistoryReadDto } from '../../dtos/issue-read.dto';
import { ISSUE_QUERIES_REPOSITORY, IssueQueriesRepository } from '../issue-queries.repository';
import { GetIssueHistoryQuery } from '../get-issue-history.query';

@Injectable()
export class GetIssueHistoryHandler {
  constructor(@Inject(ISSUE_QUERIES_REPOSITORY) private readonly queries: IssueQueriesRepository) {}

  async execute(query: GetIssueHistoryQuery): Promise<IssueHistoryReadDto[]> {
    const issue = await this.queries.findDetailsById(query.issueId);
    if (!issue) throw new NotFoundException('Issue não encontrada.');
    return this.queries.findHistoryByIssueId(query.issueId);
  }
}
