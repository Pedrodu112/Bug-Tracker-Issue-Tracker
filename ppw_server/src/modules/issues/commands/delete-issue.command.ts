/** Intenção explícita de excluir uma issue. */
export interface DeleteIssueCommand {
  readonly issueId: number;
}
