import { Issue, IssueStatus } from '../../../issues/domain/issue';
import { NewIssueHistoryEntry } from '../../../issues/domain/issue-history';

export const ISSUE_COMMANDS_REPOSITORY = Symbol('ISSUE_COMMANDS_REPOSITORY');

export type IssueUpdateResult =
  | { kind: 'updated'; issue: Issue }
  | { kind: 'not_found' }
  | { kind: 'version_conflict'; currentVersion: number };

/** Porta usada exclusivamente pelos handlers de escrita. */
export interface IssueCommandsRepository {
  findForCommand(id: number): Promise<Issue | undefined>;
  create(issue: Omit<Issue, 'id' | 'version' | 'createdAt' | 'updatedAt'>): Promise<Issue>;
  update(
    id: number,
    expectedVersion: number,
    changes: Partial<Omit<Issue, 'id' | 'version' | 'createdAt' | 'updatedAt'>>,
  ): Promise<IssueUpdateResult>;
  transitionWithHistory(
    id: number,
    expectedVersion: number,
    targetStatus: IssueStatus,
    history: NewIssueHistoryEntry,
  ): Promise<IssueUpdateResult>;
  hasHistory(id: number): Promise<boolean>;
  delete(id: number): Promise<boolean>;
}
