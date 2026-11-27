import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import './globals.css';
import { AppShell } from '@/components/layout/app-shell';

export const metadata: Metadata = {
  title: 'IssueFlow | Issue Tracker',
  description: 'Plataforma de acompanhamento de issues com fluxo de trabalho controlado.',
  icons: { icon: '/favicon.svg' },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // O disparador de global-error só existe quando a opção de testes locais está habilitada.
  if (process.env.ISSUEFLOW_ENABLE_ERROR_TESTS === 'true') {
    const cookieStore = await cookies();
    if (cookieStore.get('issueflow-test-global-error')?.value === '1') {
      throw new Error('Falha crítica simulada no layout raiz do IssueFlow.');
    }
  }

  return (
    <html lang="pt-BR">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
