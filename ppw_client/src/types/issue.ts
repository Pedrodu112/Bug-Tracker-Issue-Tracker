export const ISSUE_TYPES = ['BUG', 'FEATURE', 'TASK'] as const;
export const ISSUE_PRIORITIES = ['BAIXA', 'MEDIA', 'ALTA', 'CRITICA'] as const;
export const ISSUE_STATUSES = [
  'BACKLOG', 'TRIAGEM', 'EM_DESENVOLVIMENTO', 'CODE_REVIEW', 'QA',
  'PRONTO_PARA_DEPLOY', 'CONCLUIDO',
] as const;
export const ISSUE_ROLES = [
  'REPORTER', 'TRIAGER', 'DEVELOPER', 'REVIEWER', 'QA', 'RELEASE_MANAGER', 'ADMIN',
] as const;

export const DEVELOPERS = ['Não atribuído', 'Ana', 'Carlos', 'João', 'Pedro'];
export type IssueType = (typeof ISSUE_TYPES)[number];
export type IssuePriority = (typeof ISSUE_PRIORITIES)[number];
export type IssueStatus = (typeof ISSUE_STATUSES)[number];
export type IssueRole = (typeof ISSUE_ROLES)[number];
export type IssueAction =
  | 'INICIAR_TRIAGEM'
  | 'INICIAR_DESENVOLVIMENTO'
  | 'ENVIAR_PARA_REVISAO'
  | 'SOLICITAR_AJUSTES'
  | 'APROVAR_REVISAO'
  | 'ENVIAR_PARA_QA'
  | 'REABRIR_DESENVOLVIMENTO'
  | 'APROVAR_QA'
  | 'LIBERAR_DEPLOY';

/** DTO de leitura do módulo de projetos. */
export interface ProjectReadDto {
  id: number;
  name: string;
  description: string;
}

/** Projeção de leitura das ações permitidas para o estado atual da issue. */
export interface AvailableIssueActionReadDto {
  action: IssueAction;
  label: string;
  targetStatus: IssueStatus;
  requiresJustification: boolean;
}

export interface IssueHistoryReadDto {
  id: number;
  issueId: number;
  issueTitle?: string;
  action: IssueAction;
  previousStatus: IssueStatus;
  newStatus: IssueStatus;
  actorId: string;
  actorRole: IssueRole;
  justification: string;
  timestamp: string;
  version: number;
}

export type IssueNotificationType = 'MENTION' | 'STATUS_CHANGED' | 'ASSIGNED';

export interface IssueNotificationReadDto {
  id: number;
  recipientId: string;
  issueId: number;
  type: IssueNotificationType;
  message: string;
  createdAt: string;
  read: boolean;
}

export type IssueSlaStatus =
  | 'ON_TRACK'
  | 'AT_RISK'
  | 'BREACHED'
  | 'COMPLETED_ON_TIME'
  | 'COMPLETED_LATE';

export interface IssueSlaReadDto {
  issueId: number;
  priority: IssuePriority;
  slaHours: number;
  status: IssueSlaStatus;
  createdAt: string;
  dueAt: string;
  evaluatedAt: string;
  elapsedHours: number;
  remainingHours: number;
  progressPercent: number;
}
