import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { calculateIssueSla } from '../../../../issues/domain/issue-sla';
import { IssueSlaReadDto } from '../../dtos/issue-read.dto';
import { ISSUE_QUERIES_REPOSITORY, IssueQueriesRepository } from '../issue-queries.repository';
import { GetIssueSlaQuery } from '../get-issue-sla.query';

@Injectable()
export class GetIssueSlaHandler {
  constructor(@Inject(ISSUE_QUERIES_REPOSITORY) private readonly queries: IssueQueriesRepository) {}

  async execute(query: GetIssueSlaQuery): Promise<IssueSlaReadDto> {
    const issue = await this.queries.findDetailsById(query.issueId);
    if (!issue) throw new NotFoundException('Issue não encontrada.');
    if (issue.status !== 'CONCLUIDO') return calculateIssueSla(issue);

    const history = await this.queries.findHistoryByIssueId(query.issueId);
    const completion = [...history].reverse().find((entry) => entry.newStatus === 'CONCLUIDO');
    return calculateIssueSla(issue, new Date(), completion?.timestamp);
  }
}
