import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateIssueCommand } from './create-issue.command';

/** Contrato para editar dados descritivos; tipo e status não são editáveis aqui. */
export class UpdateIssueDetailsCommand extends PartialType(
  OmitType(CreateIssueCommand, ['type'] as const),
) {}
