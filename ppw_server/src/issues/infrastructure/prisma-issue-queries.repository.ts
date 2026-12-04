import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import {
  IssueDetailsReadDto, IssueHistoryReadDto, IssueSummaryReadDto,
} from '../../modules/issues/dtos/issue-read.dto';
import { IssueQueriesRepository } from '../../modules/issues/queries/issue-queries.repository';

const issueReadSelect = {
  id: true, version: true, projectId: true, title: true, description: true,
  type: true, priority: true, status: true, assignee: true,
  acceptanceCriteria: true, createdAt: true, updatedAt: true,
} as const;

@Injectable()
export class PrismaIssueQueriesRepository implements IssueQueriesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listSummaries(): Promise<IssueSummaryReadDto[]> {
    const records = await this.prisma.issue.findMany({
      select: issueReadSelect,
      orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
    });
    return records.map((record) => this.toIssueReadDto(record));
  }

  async findDetailsById(id: number): Promise<IssueDetailsReadDto | undefined> {
    const record = await this.prisma.issue.findUnique({ where: { id }, select: issueReadSelect });
    return record ? this.toIssueReadDto(record) : undefined;
  }

  async findHistoryByIssueId(issueId: number): Promise<IssueHistoryReadDto[]> {
    const records = await this.prisma.issueHistory.findMany({
      where: { issueId },
      orderBy: [{ timestamp: 'asc' }, { id: 'asc' }],
      select: {
        id: true, issueId: true, action: true, previousStatus: true, newStatus: true,
        actorId: true, actorRole: true, justification: true, timestamp: true, version: true,
      },
    });
    return records.map((record) => this.toHistoryReadDto(record));
  }

  async listAuditLog(): Promise<IssueHistoryReadDto[]> {
    const records = await this.prisma.issueHistory.findMany({
      orderBy: [{ timestamp: 'asc' }, { id: 'asc' }],
      select: {
        id: true, issueId: true, action: true, previousStatus: true, newStatus: true,
        actorId: true, actorRole: true, justification: true, timestamp: true, version: true,
        issue: { select: { title: true } },
      },
    });
    return records.map((record) => ({
      ...this.toHistoryReadDto(record),
      issueTitle: record.issue.title,
    }));
  }

  private toIssueReadDto(record: {
    id: number; version: number; projectId: number; title: string; description: string;
    type: IssueSummaryReadDto['type']; priority: IssueSummaryReadDto['priority'];
    status: IssueSummaryReadDto['status']; assignee: string; acceptanceCriteria: string | null;
    createdAt: Date; updatedAt: Date;
  }): IssueSummaryReadDto {
    return {
      id: record.id, version: record.version, projectId: record.projectId,
      title: record.title, description: record.description, type: record.type,
      priority: record.priority, status: record.status, assignee: record.assignee,
      acceptanceCriteria: record.acceptanceCriteria ?? undefined,
      createdAt: record.createdAt.toISOString(), updatedAt: record.updatedAt.toISOString(),
    };
  }

  private toHistoryReadDto(record: {
    id: number; issueId: number; action: IssueHistoryReadDto['action'];
    previousStatus: IssueHistoryReadDto['previousStatus']; newStatus: IssueHistoryReadDto['newStatus'];
    actorId: string; actorRole: IssueHistoryReadDto['actorRole']; justification: string;
    timestamp: Date; version: number;
  }): IssueHistoryReadDto {
    return {
      id: record.id, issueId: record.issueId, action: record.action,
      previousStatus: record.previousStatus, newStatus: record.newStatus,
      actorId: record.actorId, actorRole: record.actorRole, justification: record.justification,
      timestamp: record.timestamp.toISOString(), version: record.version,
    };
  }
}
