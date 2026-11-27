export const runtime = 'nodejs';

export async function GET() {
  if (process.env.ISSUEFLOW_ENABLE_ERROR_TESTS !== 'true') {
    return Response.json({ message: 'Rota de teste desabilitada.' }, { status: 404 });
  }

  throw new Error('Falha simulada ao consultar o serviço de persistência de issues.');
}
