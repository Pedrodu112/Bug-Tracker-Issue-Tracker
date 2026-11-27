import { ErrorTestPanel } from '@/components/monitoring/error-test-panel';

type ErrorTestsPageProps = {
  searchParams: Promise<{ scenario?: string }>;
};

export default async function ErrorTestsPage({ searchParams }: ErrorTestsPageProps) {
  const { scenario } = await searchParams;
  const testsEnabled = process.env.ISSUEFLOW_ENABLE_ERROR_TESTS === 'true';

  if (scenario === 'server' && testsEnabled) {
    throw new Error('Falha simulada ao consultar o repositório de issues no Server Component.');
  }

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Observabilidade / Resiliência</p>
          <h1>Testes de falha</h1>
          <p className="muted">
            Validação dos limites de erro do IssueFlow e da integração com o GlitchTip.
          </p>
        </div>
      </div>

      {testsEnabled ? (
        <ErrorTestPanel />
      ) : (
        <section className="card">
          <h2>Testes desabilitados</h2>
          <p className="muted">
            Para habilitar os disparadores locais, defina ISSUEFLOW_ENABLE_ERROR_TESTS=true em
            ppw_client/.env.local e reinicie o Next.js.
          </p>
        </section>
      )}
    </>
  );
}
