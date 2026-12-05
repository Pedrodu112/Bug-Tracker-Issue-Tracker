'use client';

import { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react';
import {
  createIssueCommand,
  deleteIssueCommand,
  transitionIssueStatusCommand,
  updateIssueDetailsCommand,
} from '@/lib/commands/issues.commands';
import { getIssueById, getIssues, getProjects } from '@/lib/queries/issues.queries';
import { loadIssues, loadProjects, saveIssues, saveProjects } from '@/lib/storage';
import { IssueReadDto } from '@/types/issue-read.dto';
import { CreateIssueCommand, TransitionIssueStatusCommand, UpdateIssueDetailsCommand } from '@/types/issue.commands';
import { ProjectReadDto } from '@/types/issue';

type Context = {
  issues: IssueReadDto[];
  projects: ProjectReadDto[];
  loading: boolean;
  error: string;
  addIssue: (data: CreateIssueCommand) => Promise<IssueReadDto>;
  editIssue: (id: number, data: UpdateIssueDetailsCommand) => Promise<IssueReadDto>;
  transitionIssue: (id: number, command: TransitionIssueStatusCommand) => Promise<IssueReadDto>;
  removeIssue: (id: number) => Promise<void>;
};

const IssueContext = createContext<Context | null>(null);

export function IssueProvider({ children }: { children: ReactNode }) {
  const [issues, setIssues] = useState<IssueReadDto[]>([]);
  const issuesRef = useRef<IssueReadDto[]>([]);
  const [projects, setProjects] = useState<ProjectReadDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  function replaceIssues(nextIssues: IssueReadDto[]) {
    issuesRef.current = nextIssues;
    setIssues(nextIssues);
    saveIssues(nextIssues);
  }

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        // A API é a fonte principal; o cache local não deve substituir dados atuais do servidor.
        const [apiIssues, apiProjects] = await Promise.all([getIssues(), getProjects()]);
        if (!active) return;

        replaceIssues(apiIssues);
        setProjects(apiProjects);
        saveProjects(apiProjects);
      } catch {
        if (!active) return;

        // Se a API estiver indisponível, preserva o último cache apenas para consulta.
        try {
          const localIssues = loadIssues();
          const localProjects = loadProjects();

          if (localIssues && localProjects) {
            replaceIssues(localIssues);
            setProjects(localProjects);
            setError('API indisponível. Exibindo dados locais; alterações exigem que o backend esteja ativo.');
          } else {
            setError('Não foi possível carregar os dados. Inicie o backend na porta 8000.');
          }
        } catch {
          setError('Não foi possível carregar os dados. Inicie o backend na porta 8000.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void initialize();
    return () => {
      active = false;
    };
  }, []);

  async function addIssue(data: CreateIssueCommand) {
    const receipt = await createIssueCommand(data);
    const issue = await getIssueById(receipt.id);
    replaceIssues([...issuesRef.current, issue]);
    return issue;
  }

  async function editIssue(id: number, data: Partial<CreateIssueCommand>) {
    const current = issuesRef.current.find((item) => item.id === id);
    if (!current) throw new Error('Issue não está carregada. Recarregue a página.');
    const receipt = await updateIssueDetailsCommand(id, data, current.version);
    const issue = await getIssueById(receipt.id);
    const updated = issuesRef.current.map((item) => (item.id === id ? issue : item));
    replaceIssues(updated);
    return issue;
  }

  async function transitionIssue(id: number, command: TransitionIssueStatusCommand) {
    const current = issuesRef.current.find((item) => item.id === id);
    if (!current) throw new Error('Issue não está carregada. Recarregue a página.');
    const receipt = await transitionIssueStatusCommand(id, command, current.version);
    const issue = await getIssueById(receipt.id);
    const updated = issuesRef.current.map((item) => (item.id === id ? issue : item));
    replaceIssues(updated);
    return issue;
  }

  async function removeIssue(id: number) {
    await deleteIssueCommand(id);
    replaceIssues(issuesRef.current.filter((item) => item.id !== id));
  }

  return (
    <IssueContext.Provider value={{ issues, projects, loading, error, addIssue, editIssue, transitionIssue, removeIssue }}>
      {children}
    </IssueContext.Provider>
  );
}

export function useIssues() {
  const context = useContext(IssueContext);
  if (!context) throw new Error('useIssues deve ser usado dentro de IssueProvider');
  return context;
}
