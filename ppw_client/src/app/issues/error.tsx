'use client';

import { useEffect } from 'react';
import * as Sentry from '@sentry/nextjs';
import Link from 'next/link';

type IssuesErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function IssuesError({ error, reset }: IssuesErrorProps) {

    // Erros de servidor com digest já são enviados com stack trace pelo instrumentation.ts.
    // Erros originados no cliente são enviados diretamente por esta boundary.
    useEffect(() => {
      Sentry.captureException(error, {
        tags: {
          boundary: 'issues-error-boundary',
          error_digest: error.digest ?? 'client',
        },
      });
    }, [error]);

  return (
    <section className="card">
      <p className="eyebrow">Falha no fluxo de trabalho</p>
      <h1>Não foi possível carregar esta área</h1>
      <p className="muted">
        O IssueFlow encontrou uma falha inesperada ao processar esta tela.
        O evento foi encaminhado para o monitoramento.
      </p>
      {error.digest && <p className="muted">Identificador técnico: {error.digest}</p>}
      <div className="actions">
        <button className="button" type="button" onClick={() => reset()}>
          Tentar novamente
        </button>
        <Link className="button secondary" href="/issues">
        Voltar para Issues
        </Link>
      </div>
    </section>
  );
}
