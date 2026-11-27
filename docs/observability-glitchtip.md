# Observabilidade do IssueFlow com GlitchTip

Esta documentação cobre a infraestrutura de telemetria, integração do Next.js App Router, Error Boundaries e cenários de validação do quarto trabalho.

## Decisão de versão e portas

O Compose usa GlitchTip **6.2.6**, PostgreSQL **17** e Redis **7**. A rubrica pede explicitamente serviços Web e Worker separados. O GlitchTip 7.0 (lançado em 9 de novembro de 2026) unificou servidor, worker e scheduler em um único processo; por isso, a versão 6.2.6 é a escolha compatível com o requisito de avaliação.

A porta externa do GlitchTip é **8010**, não 8000: o backend NestJS do IssueFlow já usa `localhost:8000`. A porta é vinculada ao IP local do notebook (`192.168.0.101`) para permitir o acesso pela LAN sem escutar em todas as interfaces. O Compose também define `ALLOWED_HOSTS` para esse IP e localhost. Se o IP mudar, atualize `GLITCHTIP_DOMAIN`, `ALLOWED_HOSTS` e o mapeamento de porta antes de recriar o serviço. Não configure redirecionamento dessa porta no roteador; PostgreSQL e Redis não publicam portas.

## 1. Subir GlitchTip no WSL 2

No Ubuntu/WSL, entre na pasta `infra/glitchtip` do repositório. No computador utilizado na configuração atual, o caminho Windows pode ser acessado pelo WSL como:

```bash
cd /mnt/d/Documentos/Documents/VScode/Bug-Tracker-Issue-Tracker/infra/glitchtip
```

Se o repositório estiver em outro local, ajuste apenas o caminho.

Crie o arquivo local de credenciais:

```bash
cp .env.example .env
openssl rand -hex 32
```

Use o valor gerado como `SECRET_KEY`; defina também uma senha forte para `POSTGRES_PASSWORD` dentro de `.env`:

```bash
nano .env
```

Não versione nem compartilhe `.env`. O arquivo já é ignorado pelo Git.

Valide a configuração e suba os serviços:

```bash
docker compose config
docker compose pull
docker compose up -d
docker compose ps -a
```

O Compose inicia PostgreSQL e Redis, executa o serviço de migração e só depois libera Web e Worker. Confirme que o container `migrate` terminou com código 0 e que `web` e `worker` estão em execução:

```bash
docker compose logs --tail=80 migrate web worker
```

Descubra o IP do notebook com `hostname -I` e abra `http://IP_DO_NOTEBOOK:8010` no navegador do computador principal (ou `http://localhost:8010` no próprio notebook). Registre o usuário administrador, crie uma organização e um projeto com plataforma **JavaScript / Next.js**. Copie a DSN do projeto. Use exatamente a DSN exibida pelo GlitchTip; não invente nem altere a chave ou o ID do projeto.

## 2. Integrar o SDK ao Next.js

No PowerShell, entre em `ppw_client` e instale as dependências. Este comando também atualiza o `package-lock.json` para registrar o SDK recém-adicionado:

```powershell
cd ppw_client
npm.cmd install
```

O projeto usa Next.js 15.5.2. A inicialização do navegador segue a convenção `instrumentation-client.ts`, suportada pelas versões recentes do Next.js. A inicialização server/edge e a captura de falhas não tratadas em requisições ficam em `instrumentation.ts`.

Crie `ppw_client/.env.local`:

```dotenv
NEXT_PUBLIC_GLITCHTIP_DSN=http://CHAVE_PUBLICA@IP_DO_NOTEBOOK:8010/ID_DO_PROJETO
ISSUEFLOW_ENABLE_ERROR_TESTS=true
```

Substitua o valor inteiro de `NEXT_PUBLIC_GLITCHTIP_DSN` pela DSN copiada do GlitchTip. A porta 8010 é intencional: a API NestJS usa a 8000. `.env.local` é ignorado pelo Git.

Reinicie o Next.js após alterar o arquivo:

```powershell
npm.cmd run dev
```

## 3. Tratamento de erros implementado

- `src/app/issues/error.tsx`: Error Boundary específico para a área de issues. Registra erros originados no cliente e oferece recuperação por `reset()`.
- `src/app/global-error.tsx`: fallback crítico para erros no layout raiz. Define suas próprias tags `html` e `body`.
- `instrumentation-client.ts`: inicializa o SDK no navegador.
- `sentry.server.config.ts` e `sentry.edge.config.ts`: inicializam os runtimes servidor e Edge.
- `instrumentation.ts`: carrega a configuração server/edge e exporta `Sentry.captureRequestError`, capturando erros não tratados em Server Components e Route Handlers.

Erros server-side com `digest` são enviados pelo hook do servidor para preservar o stack trace original. A Error Boundary registra diretamente os erros de cliente, evitando duplicar eventos server-side já identificados por digest.

## 4. Cenários de teste

Com o frontend em execução e `ISSUEFLOW_ENABLE_ERROR_TESTS=true`, abra:

**http://localhost:3000/issues/testes-erros**

Há quatro disparadores locais:

1. **Client-side:** força uma exceção durante a renderização React. A boundary de `/issues` deve exibir o fallback e o botão Tentar novamente.
2. **Server Component:** navega para `?scenario=server` e lança uma exceção antes da renderização. O servidor envia o stack trace ao GlitchTip; a boundary apresenta o fallback.
3. **Route Handler assíncrono:** faz uma requisição a `/api/monitoramento/falha`, que responde 500 de propósito. O hook `onRequestError` envia o erro server-side.
4. **Layout raiz:** grava um cookie de teste e recarrega a aplicação. O layout lança uma exceção controlada e deve aparecer `global-error.tsx`. O botão de recuperação remove o cookie antes de chamar `reset()`.

Os disparadores são exclusivamente para avaliação local. Não habilite `ISSUEFLOW_ENABLE_ERROR_TESTS` em produção.

## 5. Evidências para entrega

Capture evidências da execução real e salve em `docs/evidencias/`:

- `issueflow-error-boundary.png`: fallback da Error Boundary depois do erro client-side.
- `glitchtip-event-client.png`: evento client-side no projeto do GlitchTip, incluindo ambiente e stack trace.
- `glitchtip-event-server.png`: evento do Server Component ou Route Handler com stack trace do servidor.
- `issueflow-global-error.png`: fallback de `global-error.tsx`.

No painel do GlitchTip, abra cada evento para mostrar exception, stack trace, ambiente e timestamp. Faça as capturas com o endereço do projeto visível quando possível.

## 6. Diagnóstico e desligamento

```bash
docker compose ps
docker compose logs --tail=100 web worker migrate
docker compose stop
```

Para iniciar os serviços novamente:

```bash
docker compose start
```

`docker compose down` remove os containers e mantém os volumes. **Não use `docker compose down -v` durante a entrega**, pois isso apaga o banco de eventos e os dados do GlitchTip.

Se a porta 8010 estiver ocupada, altere somente a porta externa em `compose.yaml` e o valor de `GLITCHTIP_DOMAIN` no `.env`; use a mesma porta na DSN. Não altere a porta interna 8000 do container.


## 7. Perfil de baixo consumo para o Sony Vaio

O Compose foi dimensionado para o notebook de avaliação (4 GB de RAM reconhecidos pelo Linux, aproximadamente 2,7 GiB disponíveis antes de iniciar os containers e dois CPUs lógicos). Os limites abaixo são tetos, não reservas de memória:

| Serviço | Limite de RAM | Limite de CPU |
| --- | ---: | ---: |
| PostgreSQL | 640 MiB | 0,65 CPU |
| Redis | 128 MiB | 0,15 CPU |
| GlitchTip Web | 512 MiB | 0,75 CPU |
| GlitchTip Worker | 384 MiB | 0,35 CPU |
| Migração | 384 MiB (somente durante a migração) | 0,50 CPU |

O total máximo simultâneo dos quatro serviços permanentes é de 1.664 MiB. A migração é um container temporário e termina antes de Web e Worker iniciarem.

Outras reduções aplicadas:
- GlitchTip usa concorrência de tarefas 1, pool PostgreSQL de 2 conexões, um processo Web (`run-granian.sh`) e um Worker separado (`run-worker.sh`); o worker embutido no Web é explicitamente desativado.
- Monitoramento de uptime e ingestão de logs opcionais ficam desativados.
- PostgreSQL usa `shared_buffers=96MB`, `work_mem=4MB`, `maintenance_work_mem=48MB`, `max_connections=20` e `max_locks_per_transaction=512`.
- Redis é limitado a 96 MiB de dados em memória e usa AOF para persistir a fila. Não usa snapshots RDB.
- Logs dos containers têm rotação de 5 MiB por arquivo, no máximo dois arquivos.
- Não instalamos pgAdmin, Nginx, Docker Desktop ou ferramentas de observabilidade adicionais.

Acompanhe o consumo real em outra janela:

```bash
docker stats --no-stream
free -h
```

Durante a avaliação, não abra IDE, navegador pesado ou compilação Next.js no notebook servidor. Use o computador principal para desenvolver e abrir o painel GlitchTip. Quando terminar a validação, pare a pilha:

```bash
docker compose stop
sudo systemctl stop docker
```

Para usar novamente:

```bash
sudo systemctl start docker
docker compose start
```

Esses limites são um perfil inicial conservador, não um benchmark certificado. Se algum container reiniciar com `OOMKilled` ou atingir o limite continuamente, reajustaremos os limites a partir de `docker stats` e dos logs, sem aumentar tudo indiscriminadamente.
