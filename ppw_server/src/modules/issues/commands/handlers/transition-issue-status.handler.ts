import {
  BadRequestException, ConflictException, ForbiddenException, Inject, Injectable,
  NotFoundException, Optional, UnprocessableEntityException,
} from '@nestjs/common';
import { Issue, IssueType } from '../../../../issues/domain/issue';
import { ISSUE_EVENT_PUBLISHER, IssueEventPublisher } from '../../../../issues/domain/issue-event';
import { ISSUE_ROLES, IssueRole } from '../../../../issues/domain/issue-transition';
import { IssueTransitionPolicyRegistry } from '../../../../issues/application/workflow/issue-transition-policy.registry';
import { IssueTransitionGuards } from '../../../../issues/application/workflow/issue-transition.guards';
import { IssueStateRegistry } from '../../../../issues/application/workflow/issue-state.registry';
import { ISSUE_COMMANDS_REPOSITORY, IssueCommandsRepository, IssueUpdateResult } from '../issue-commands.repository';
import { TransitionIssueStatusCommand } from '../transition-issue-status.command';

@Injectable()
export class TransitionIssueStatusHandler {
  private readonly policyRegistry = new IssueTransitionPolicyRegistry();
  private readonly transitionGuards = new IssueTransitionGuards();
  private readonly stateRegistry = new IssueStateRegistry();

  constructor(
    @Inject(ISSUE_COMMANDS_REPOSITORY) private readonly repository: IssueCommandsRepository,
    @Optional() @Inject(ISSUE_EVENT_PUBLISHER) private readonly eventPublisher?: IssueEventPublisher,
  ) {}

  /** Valida invariantes/FSM, persiste estado e auditoria, e retorna somente o ID. */
  async execute(issueId: number, command: TransitionIssueStatusCommand, expectedVersion: number): Promise<number> {
    const issue = await this.repository.findForCommand(issueId);
    if (!issue) throw new NotFoundException('Issue não encontrada.');
    this.assertExpectedVersion(issue, expectedVersion);
    this.assertValidRole(command.actorRole);

    if (!command.actorId?.trim()) throw new BadRequestException('O identificador do autor é obrigatório.');

    const policy = this.policyRegistry.get(issue.type as IssueType);
    const currentState = this.stateRegistry.get(issue.status);
    const rule = currentState.findTransition(command.action, policy);

    if (!rule || rule.from !== issue.status) {
      throw new UnprocessableEntityException(
        'A ação ' + command.action + ' não é permitida quando a issue está em ' + issue.status + '.',
      );
    }
    if (!rule.roles.includes(command.actorRole)) {
      throw new ForbiddenException('Seu perfil não possui permissão para executar esta transição.');
    }

    const guardFailure = this.transitionGuards.getFailure(issue, rule, command.justification);
    if (guardFailure) throw new BadRequestException(guardFailure);

    const result = await this.repository.transitionWithHistory(issueId, expectedVersion, rule.to, {
      issueId,
      action: rule.action,
      previousStatus: issue.status,
      newStatus: rule.to,
      actorId: command.actorId.trim(),
      actorRole: command.actorRole,
      justification: command.justification?.trim() || 'Ação ' + rule.label + ' executada pelo fluxo de trabalho.',
    });
    const updated = this.unwrapUpdateResult(result);
    await this.eventPublisher?.publish({
      type: 'ISSUE_TRANSITIONED',
      issue: updated,
      previousStatus: issue.status,
      actorId: command.actorId.trim(),
      occurredAt: new Date().toISOString(),
    });
    return issueId;
  }

  private assertExpectedVersion(issue: Issue, expectedVersion: number): void {
    if (!Number.isSafeInteger(expectedVersion) || expectedVersion < 1) {
      throw new BadRequestException('A versão esperada da issue é obrigatória.');
    }
    if (issue.version !== expectedVersion) {
      throw new ConflictException(
        'A issue foi modificada por outra operação. Versão atual: ' + issue.version + '. Recarregue os dados.',
      );
    }
  }

  private assertValidRole(role: string): asserts role is IssueRole {
    if (!ISSUE_ROLES.some((candidate) => candidate === role)) {
      throw new BadRequestException('Perfil de usuário inválido.');
    }
  }

  private unwrapUpdateResult(result: IssueUpdateResult): Issue {
    if (result.kind === 'not_found') throw new NotFoundException('Issue não encontrada.');
    if (result.kind === 'version_conflict') {
      throw new ConflictException(
        'Conflito de transição: a versão atual é ' + result.currentVersion + '. Recarregue os dados.',
      );
    }
    return result.issue;
  }
}
