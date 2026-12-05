import { CreateIssueHandler } from './commands/handlers/create-issue.handler';
import { UpdateIssueDetailsHandler } from './commands/handlers/update-issue-details.handler';
import { GetIssueByIdHandler } from './queries/handlers/get-issue-by-id.handler';
import { ListIssuesSummaryHandler } from './queries/handlers/list-issues-summary.handler';
import { InMemoryIssuesRepository } from '../../issues/infrastructure/in-memory-issues.repository';
import { InMemoryProjectsRepository } from '../../projects/infrastructure/in-memory-projects.repository';

describe('CQRS — contrato de Commands e Queries', () => {
  it('cria uma issue e retorna somente o identificador; a leitura recupera o DTO', async () => {
    const repository = new InMemoryIssuesRepository();
    const projects = new InMemoryProjectsRepository();
    const create = new CreateIssueHandler(repository, projects);
    const id = await create.execute({
      projectId: 1,
      title: 'Issue CQRS',
      description: 'Criada através de um Command.',
      type: 'TASK',
      priority: 'MEDIA',
      assignee: 'Ana',
    });

    expect(typeof id).toBe('number');
    const read = await new GetIssueByIdHandler(repository).execute({ issueId: id });
    expect(read).toMatchObject({ id, title: 'Issue CQRS', status: 'BACKLOG' });
  });

  it('atualiza dados com um Command que retorna ID e lê uma projeção separada', async () => {
    const repository = new InMemoryIssuesRepository();
    const create = new CreateIssueHandler(repository, new InMemoryProjectsRepository());
    const id = await create.execute({
      projectId: 1,
      title: 'Antes',
      description: 'Descrição inicial.',
      type: 'TASK',
      priority: 'BAIXA',
      assignee: 'Ana',
    });

    const updatedId = await new UpdateIssueDetailsHandler(
      repository,
      new InMemoryProjectsRepository(),
    ).execute(id, { title: 'Depois' }, 1);

    expect(updatedId).toBe(id);
    const summary = await new ListIssuesSummaryHandler(repository).execute({});
    expect(summary.find((item) => item.id === id)?.title).toBe('Depois');
  });
});
