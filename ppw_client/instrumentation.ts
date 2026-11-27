import * as Sentry from '@sentry/nextjs';
import type { Instrumentation } from 'next';

export async function register() {
  console.log('[GlitchTip] Inicializando:', {
    runtime: process.env.NEXT_RUNTIME,
    dsnConfigurado: Boolean(process.env.NEXT_PUBLIC_GLITCHTIP_DSN),
  });

  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config');
    console.log('[GlitchTip] Configuração Node.js carregada.');
  }

  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('./sentry.edge.config');
    console.log('[GlitchTip] Configuração Edge carregada.');
  }
}

export const onRequestError: Instrumentation.onRequestError =
  async (error, request, context) => {
    console.error('[GlitchTip] Captura de erro do servidor:', {
      mensagem: error instanceof Error ? error.message : String(error),
      caminho: request.path,
      tipo: context.routeType,
    });

    Sentry.captureRequestError(error, request, context);

    const enviado = await Sentry.flush(2000);

    console.log('[GlitchTip] Finalização do envio:', enviado);
  };
