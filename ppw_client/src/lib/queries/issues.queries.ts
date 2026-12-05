import {
  AvailableIssueActionReadDto,
  IssueHistoryReadDto,
  IssueNotificationReadDto,
  IssueRole,
  IssueSlaReadDto,
  ProjectReadDto,
} from '@/types/issue';
import { IssueReadDto } from '@/types/issue-read.dto';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

async function query<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, { cache: 'no-store' });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Não foi possível consultar os dados.');
  }
  return response.json() as Promise<T>;
}

export const getIssues = () => query<IssueReadDto[]>('/issues');
export const getIssueById = (id: number) => query<IssueReadDto>(`/issues/${id}`);
export const getIssueSla = (id: number) => query<IssueSlaReadDto>(`/issues/${id}/sla`);
export const getIssueHistory = (id: number) =>
  query<IssueHistoryReadDto[]>(`/issues/${id}/history`);
export const getAuditLog = () => query<IssueHistoryReadDto[]>('/issues/audit');
export const getIssueNotifications = (recipientId: string) =>
  query<IssueNotificationReadDto[]>(`/notifications/${encodeURIComponent(recipientId)}`);
export const getProjects = () => query<ProjectReadDto[]>('/projetos');
export const getProjectById = (id: number) => query<ProjectReadDto>(`/projetos/${id}`);
export const getAvailableIssueActions = (id: number, actorRole: IssueRole) =>
  query<AvailableIssueActionReadDto[]>(
    `/issues/${id}/actions?actorRole=${encodeURIComponent(actorRole)}`,
  );
