'use client';

import { useState } from 'react';

export function ErrorTestPanel() {
  const [renderFailure, setRenderFailure] = useState(false);
  const [apiResult, setApiResult] = useState('');

  // O erro é lançado durante a renderização seguinte, pois Error Boundaries
  // do React não capturam exceções lançadas diretamente em event handlers.
  if (renderFailure) {
    throw new Error('Falha ao renderizar o painel de issues no client.');
  }

  async function testApiFailure() {
    setApiResult('Enviando requisição de teste...');
    try {
      const response = await fetch('/api/monitoramento/falha', { cache: 'no-store' });
      setApiResult(
        `O endpoint respondeu HTTP ${response.status}. Confira o evento de servidor no GlitchTip.`,
      );
    } catch {
      setApiResult('A requisição falhou. Confira o terminal e o GlitchTip.');
    }
  }

  function testGlobalFailure() {
    document.cookie = 'issueflow-test-global-error=1; Path=/; Max-Age=60; SameSite=Lax';
    window.location.assign('/');
  }

  return (
    <section className="card">
      <p className="eyebrow">Validação de resiliência</p>
      <h2>Cenários controlados de falha</h2>
      <p className="muted">
        Use estes disparadores somente no ambiente local de avaliação. Cada cenário gera um evento
        identificável no GlitchTip.
      </p>

      <div className="actions" style={{ marginTop: 18 }}>
        <button className="button danger" type="button" onClick={() => setRenderFailure(true)}>
          1. Falha de renderização no Client
        </button>
        <button
          className="button secondary"
          type="button"
          onClick={() => window.location.assign('/issues/testes-erros?scenario=server')}
        >
          2. Falha no Server Component
        </button>
        <button className="button secondary" type="button" onClick={() => void testApiFailure()}>
          3. Falha assíncrona na API
        </button>
        <button className="button secondary" type="button" onClick={testGlobalFailure}>
          4. Falha do layout raiz (global-error)
        </button>
      </div>

      {apiResult && <p className="muted" role="status" style={{ marginTop: 16 }}>{apiResult}</p>}
    </section>
  );
}
