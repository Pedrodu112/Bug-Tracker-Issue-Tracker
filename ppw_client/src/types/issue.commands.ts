import { IssueAction, IssuePriority, IssueRole, IssueType } from './issue';

/** Contrato de entrada para criar uma issue; campos gerados pelo servidor não fazem parte dele. */
export interface CreateIssueCommand {
  projectId: number;
  title: string;
  description: string;
  type: IssueType;
  priority: IssuePriority;
  assignee: string;
  acceptanceCriteria?: string;
}

/** Atualiza somente dados editáveis. Tipo e status são imutáveis neste comando. */
export type UpdateIssueDetailsCommand = Partial<Omit<CreateIssueCommand, 'type'>>;

/** Intenção de negócio para executar uma transição da FSM. */
export interface TransitionIssueStatusCommand {
  action: IssueAction;
  actorId: string;
  actorRole: IssueRole;
  justification?: string;
}

/** A resposta dos Commands expõe somente o identificador afetado. */
export interface CommandReceipt {
  id: number;
}
