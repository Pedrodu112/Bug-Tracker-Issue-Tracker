import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IssueDetailsReadDto } from '../../dtos/issue-read.dto';
import { ISSUE_QUERIES_REPOSITORY, IssueQueriesRepository } from '../issue-queries.repository';
import { GetIssueByIdQuery } from '../get-issue-by-id.query';

@Injectable()
export class GetIssueByIdHandler {
  constructor(@Inject(ISSUE_QUERIES_REPOSITORY) private readonly queries: IssueQueriesRepository) {}

  async execute(query: GetIssueByIdQuery): Promise<IssueDetailsReadDto> {
    const issue = await this.queries.findDetailsById(query.issueId);
    if (!issue) throw new NotFoundException('Issue não encontrada.');
    return issue;
  }
}
