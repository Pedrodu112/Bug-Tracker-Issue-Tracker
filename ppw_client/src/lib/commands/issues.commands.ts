import {
  CommandReceipt,
  CreateIssueCommand,
  TransitionIssueStatusCommand,
  UpdateIssueDetailsCommand,
} from '@/types/issue.commands';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

async function command<T>(path: string, options: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Não foi possível concluir o comando.');
  }
  return response.status === 204 ? (undefined as T) : (response.json() as Promise<T>);
}

export const createIssueCommand = (payload: CreateIssueCommand) =>
  command<CommandReceipt>('/issues', { method: 'POST', body: JSON.stringify(payload) });

export const updateIssueDetailsCommand = (
  id: number,
  payload: UpdateIssueDetailsCommand,
  expectedVersion: number,
) => command<CommandReceipt>(`/issues/${id}`, {
  method: 'PATCH',
  headers: { 'If-Match': `"${expectedVersion}"` },
  body: JSON.stringify(payload),
});

export const transitionIssueStatusCommand = (
  id: number,
  payload: TransitionIssueStatusCommand,
  expectedVersion: number,
) => command<CommandReceipt>(`/issues/${id}/transitions`, {
  method: 'POST',
  headers: { 'If-Match': `"${expectedVersion}"` },
  body: JSON.stringify(payload),
});

export const deleteIssueCommand = (id: number) =>
  command<void>(`/issues/${id}`, { method: 'DELETE' });
