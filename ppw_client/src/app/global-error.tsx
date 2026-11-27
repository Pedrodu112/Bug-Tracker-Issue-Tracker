'use client';

import { useEffect } from 'react';
import * as Sentry from '@sentry/nextjs';

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    // O instrumentation do servidor registra o stack trace original dos erros com digest.
    if (!error.digest) {
      Sentry.captureException(error, {
        tags: { boundary: 'global-error-boundary' },
      });
    }
  }, [error]);

  function recover() {
    document.cookie = 'issueflow-test-global-error=; Path=/; Max-Age=0; SameSite=Lax';
    reset();
  }

  return (
    <html lang="pt-BR">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#080d14', color: '#edf4ff', fontFamily: 'Arial, Helvetica, sans-serif', padding: 24 }}>
        <main style={{ width: 'min(620px, 100%)', border: '1px solid #743944', borderRadius: 14, background: '#111a26', padding: 28 }}>
          <p style={{ color: '#ef9298', fontSize: 12, fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase' }}>Falha crítica</p>
          <h1 style={{ marginTop: 0 }}>O IssueFlow encontrou um erro global</h1>
          <p style={{ color: '#b9c6d6', lineHeight: 1.6 }}>
            O layout principal não pôde ser carregado. O erro foi encaminhado ao serviço de monitoramento.
          </p>
          {error.digest && <p style={{ color: '#91a0b5', fontSize: 12 }}>Identificador técnico: {error.digest}</p>}
          <button type="button" onClick={recover} style={{ border: 0, borderRadius: 8, padding: '10px 15px', background: '#52a0ff', color: '#061220', fontWeight: 700, cursor: 'pointer' }}>
            Limpar teste e tentar novamente
          </button>
        </main>
      </body>
    </html>
  );
}
