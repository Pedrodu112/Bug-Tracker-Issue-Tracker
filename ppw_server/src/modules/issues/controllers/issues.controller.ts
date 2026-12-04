import {
  Body, Controller, Delete, Get, Headers, HttpCode, HttpException, Param, ParseIntPipe,
  Patch, Post, Query,
} from '@nestjs/common';
import { CreateIssueCommand } from '../commands/create-issue.command';
import { UpdateIssueDetailsCommand } from '../commands/update-issue-details.command';
import { TransitionIssueStatusCommand } from '../commands/transition-issue-status.command';
import { CreateIssueHandler } from '../commands/handlers/create-issue.handler';
import { UpdateIssueDetailsHandler } from '../commands/handlers/update-issue-details.handler';
import { TransitionIssueStatusHandler } from '../commands/handlers/transition-issue-status.handler';
import { DeleteIssueHandler } from '../commands/handlers/delete-issue.handler';
import { ListIssuesSummaryHandler } from '../queries/handlers/list-issues-summary.handler';
import { GetIssueByIdHandler } from '../queries/handlers/get-issue-by-id.handler';
import { GetIssueHistoryHandler } from '../queries/handlers/get-issue-history.handler';
import { GetIssueSlaHandler } from '../queries/handlers/get-issue-sla.handler';
import { ListIssuesAuditHandler } from '../queries/handlers/list-issues-audit.handler';
import { GetAvailableIssueActionsHandler } from '../queries/handlers/get-available-issue-actions.handler';

@Controller('issues')
export class IssuesController {
  constructor(
    private readonly createIssue: CreateIssueHandler,
    private readonly updateIssueDetails: UpdateIssueDetailsHandler,
    private readonly transitionIssueStatus: TransitionIssueStatusHandler,
    private readonly deleteIssue: DeleteIssueHandler,
    private readonly listIssues: ListIssuesSummaryHandler,
    private readonly getIssueById: GetIssueByIdHandler,
    private readonly getIssueHistory: GetIssueHistoryHandler,
    private readonly getIssueSla: GetIssueSlaHandler,
    private readonly listIssuesAudit: ListIssuesAuditHandler,
    private readonly getAvailableIssueActions: GetAvailableIssueActionsHandler,
  ) {}

  @Get('audit')
  listAudit() { return this.listIssuesAudit.execute({}); }

  @Get()
  list() { return this.listIssues.execute({}); }

  @Get(':id/actions')
  availableActions(@Param('id', ParseIntPipe) issueId: number, @Query('actorRole') actorRole: string) {
    return this.getAvailableIssueActions.execute({ issueId, actorRole });
  }

  @Get(':id/sla')
  sla(@Param('id', ParseIntPipe) issueId: number) {
    return this.getIssueSla.execute({ issueId });
  }

  @Get(':id/history')
  history(@Param('id', ParseIntPipe) issueId: number) {
    return this.getIssueHistory.execute({ issueId });
  }

  @Get(':id')
  details(@Param('id', ParseIntPipe) issueId: number) {
    return this.getIssueById.execute({ issueId });
  }

  @Post()
  async create(@Body() command: CreateIssueCommand): Promise<{ id: number }> {
    return { id: await this.createIssue.execute(command) };
  }

  @Post(':id/transitions')
  async transition(
    @Param('id', ParseIntPipe) issueId: number,
    @Body() command: TransitionIssueStatusCommand,
    @Headers('if-match') ifMatch?: string,
  ): Promise<{ id: number }> {
    return { id: await this.transitionIssueStatus.execute(issueId, command, this.parseExpectedVersion(ifMatch)) };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) issueId: number,
    @Body() command: UpdateIssueDetailsCommand,
    @Headers('if-match') ifMatch?: string,
  ): Promise<{ id: number }> {
    return { id: await this.updateIssueDetails.execute(issueId, command, this.parseExpectedVersion(ifMatch)) };
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) issueId: number): Promise<void> {
    await this.deleteIssue.execute({ issueId });
  }

  private parseExpectedVersion(ifMatch?: string): number {
    const normalized = ifMatch?.trim().replace(/^W\//, '').replace(/^"|"$/g, '');
    const version = Number(normalized);
    if (!normalized || !/^\d+$/.test(normalized) || !Number.isSafeInteger(version) || version < 1) {
      throw new HttpException(
        'Envie o cabeçalho If-Match com a versão atual da issue, por exemplo: "1".',
        428,
      );
    }
    return version;
  }
}
