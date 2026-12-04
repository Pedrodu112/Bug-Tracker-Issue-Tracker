import {
  BadRequestException, ConflictException, Inject, Injectable, NotFoundException, Optional,
} from '@nestjs/common';
import { PROJECTS_REPOSITORY, ProjectsRepository } from '../../../../projects/application/ports/projects.repository';
import { ISSUE_EVENT_PUBLISHER, IssueEventPublisher } from '../../../../issues/domain/issue-event';
import { Issue } from '../../../../issues/domain/issue';
import { ISSUE_COMMANDS_REPOSITORY, IssueCommandsRepository, IssueUpdateResult } from '../issue-commands.repository';
import { UpdateIssueDetailsCommand } from '../update-issue-details.command';

@Injectable()
export class UpdateIssueDetailsHandler {
  constructor(
    @Inject(ISSUE_COMMANDS_REPOSITORY) private readonly repository: IssueCommandsRepository,
    @Inject(PROJECTS_REPOSITORY) private readonly projectsRepository: ProjectsRepository,
    @Optional() @Inject(ISSUE_EVENT_PUBLISHER) private readonly eventPublisher?: IssueEventPublisher,
  ) {}

  /** Atualiza os dados editáveis e devolve apenas o ID da issue afetada. */
  async execute(issueId: number, command: UpdateIssueDetailsCommand, expectedVersion: number): Promise<number> {
    const current = await this.repository.findForCommand(issueId);
    if (!current) throw new NotFoundException('Issue não encontrada.');
    this.assertExpectedVersion(current, expectedVersion);

    if (Object.prototype.hasOwnProperty.call(command, 'status')) {
      throw new BadRequestException('O status não pode ser alterado pelo PATCH genérico. Use uma ação explícita de transição.');
    }
    if (Object.prototype.hasOwnProperty.call(command, 'type')) {
      throw new BadRequestException('O tipo da issue é imutável após a criação para impedir desvios nas regras da FSM.');
    }
    if (Object.keys(command).length === 0) {
      throw new BadRequestException('Informe ao menos um campo para atualizar.');
    }
    if (command.projectId !== undefined) {
      const project = await this.projectsRepository.findById(command.projectId);
      if (!project) throw new NotFoundException('Projeto não encontrado.');
    }

    const result = await this.repository.update(
      issueId,
      expectedVersion,
      command as Partial<Omit<Issue, 'id' | 'version' | 'createdAt' | 'updatedAt'>>,
    );
    const updated = this.unwrapUpdateResult(result);
    await this.eventPublisher?.publish({
      type: 'ISSUE_UPDATED',
      issue: updated,
      previousIssue: current,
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

  private unwrapUpdateResult(result: IssueUpdateResult): Issue {
    if (result.kind === 'not_found') throw new NotFoundException('Issue não encontrada.');
    if (result.kind === 'version_conflict') {
      throw new ConflictException(
        'Conflito de edição: a versão atual é ' + result.currentVersion + '. Recarregue a issue antes de tentar novamente.',
      );
    }
    return result.issue;
  }
}
