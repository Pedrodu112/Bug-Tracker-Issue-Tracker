import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ISSUE_COMMANDS_REPOSITORY, IssueCommandsRepository } from '../issue-commands.repository';
import { DeleteIssueCommand } from '../delete-issue.command';

@Injectable()
export class DeleteIssueHandler {
  constructor(
    @Inject(ISSUE_COMMANDS_REPOSITORY) private readonly repository: IssueCommandsRepository,
  ) {}

  async execute(command: DeleteIssueCommand): Promise<void> {
    const issue = await this.repository.findForCommand(command.issueId);
    if (!issue) throw new NotFoundException('Issue não encontrada.');
    if (await this.repository.hasHistory(command.issueId)) {
      throw new ConflictException('Esta issue possui histórico de auditoria e não pode ser excluída.');
    }
    const deleted = await this.repository.delete(command.issueId);
    if (!deleted) throw new NotFoundException('Issue não encontrada.');
  }
}
