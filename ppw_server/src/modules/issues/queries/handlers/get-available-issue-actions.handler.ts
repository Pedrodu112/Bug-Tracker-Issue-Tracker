import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IssueType } from '../../../../issues/domain/issue';
import { ISSUE_ROLES, IssueRole } from '../../../../issues/domain/issue-transition';
import { AvailableIssueActionReadDto } from '../../dtos/issue-read.dto';
import { IssueTransitionPolicyRegistry } from '../../../../issues/application/workflow/issue-transition-policy.registry';
import { IssueTransitionGuards } from '../../../../issues/application/workflow/issue-transition.guards';
import { IssueStateRegistry } from '../../../../issues/application/workflow/issue-state.registry';
import { ISSUE_QUERIES_REPOSITORY, IssueQueriesRepository } from '../issue-queries.repository';
import { GetAvailableIssueActionsQuery } from '../get-available-issue-actions.query';

@Injectable()
export class GetAvailableIssueActionsHandler {
  private readonly policyRegistry = new IssueTransitionPolicyRegistry();
  private readonly transitionGuards = new IssueTransitionGuards();
  private readonly stateRegistry = new IssueStateRegistry();

  constructor(@Inject(ISSUE_QUERIES_REPOSITORY) private readonly queries: IssueQueriesRepository) {}

  async execute(query: GetAvailableIssueActionsQuery): Promise<AvailableIssueActionReadDto[]> {
    if (!ISSUE_ROLES.some((candidate) => candidate === query.actorRole)) {
      throw new BadRequestException('Perfil de usuário inválido.');
    }
    const issue = await this.queries.findDetailsById(query.issueId);
    if (!issue) throw new NotFoundException('Issue não encontrada.');

    const role = query.actorRole as IssueRole;
    const policy = this.policyRegistry.get(issue.type as IssueType);
    return this.stateRegistry.get(issue.status)
      .getAvailableTransitions(policy)
      .filter((rule) => rule.roles.includes(role))
      .filter((rule) => !this.transitionGuards.getFailure(issue, rule, undefined, false))
      .map((rule) => ({
        action: rule.action,
        label: rule.label,
        targetStatus: rule.to,
        requiresJustification: Boolean(rule.requiresJustification),
      }));
  }
}
