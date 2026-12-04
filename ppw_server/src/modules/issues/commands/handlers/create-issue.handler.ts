import { Inject, Injectable, NotFoundException, Optional } from '@nestjs/common';
import { PROJECTS_REPOSITORY, ProjectsRepository } from '../../../../projects/application/ports/projects.repository';
import { ISSUE_EVENT_PUBLISHER, IssueEventPublisher } from '../../../../issues/domain/issue-event';
import { ISSUE_COMMANDS_REPOSITORY, IssueCommandsRepository } from '../issue-commands.repository';
import { CreateIssueCommand } from '../create-issue.command';

@Injectable()
export class CreateIssueHandler {
  constructor(
    @Inject(ISSUE_COMMANDS_REPOSITORY) private readonly repository: IssueCommandsRepository,
    @Inject(PROJECTS_REPOSITORY) private readonly projectsRepository: ProjectsRepository,
    @Optional() @Inject(ISSUE_EVENT_PUBLISHER) private readonly eventPublisher?: IssueEventPublisher,
  ) {}

  /** Retorna somente o identificador; a representação completa pertence às Queries. */
  async execute(command: CreateIssueCommand): Promise<number> {
    const project = await this.projectsRepository.findById(command.projectId);
    if (!project) throw new NotFoundException('Projeto não encontrado.');

    const issue = await this.repository.create({ ...command, status: 'BACKLOG' });
    await this.eventPublisher?.publish({
      type: 'ISSUE_CREATED',
      issue,
      occurredAt: new Date().toISOString(),
    });
    return issue.id;
  }
}
