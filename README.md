# Admin EID

Boilerplate de API de administração construído com **NestJS 11 + Fastify**, seguindo os princípios de Clean Architecture. Inclui autenticação JWT RS256 com rotação de tokens, autorização baseada em CASL, audit log automático via Prisma Extension, filas de e-mail com BullMQ e isolamento completo nos testes E2E.

---

## Stack

| Camada          | Tecnologia                 |
| --------------- | -------------------------- |
| Framework       | NestJS 11 + Fastify 5      |
| Banco de dados  | PostgreSQL 18 + Prisma 7   |
| Autenticação    | JWT RS256 (`passport-jwt`) |
| Autorização     | CASL 6                     |
| Cache / Filas   | Redis 7 + BullMQ 5         |
| E-mail          | Postmark                   |
| Validação       | Zod 4                      |
| Testes          | Vitest 4 + Supertest       |
| Package manager | pnpm                       |

---

## Pré-requisitos

- Node.js >= 22
- pnpm >= 9
- Docker + Docker Compose (para o ambiente de desenvolvimento)

---

## Setup

### Setup rápido (projeto recém-clonado)

```bash
./scripts/setup.sh
```

O script instala dependências, cria `.env` a partir de `.env.example`, gera as chaves RSA para JWT (se ainda não existirem) e executa `prisma generate`. Detalhes de como rodar em **dev** e **prod** e a estrutura das pastas `docker/` e `scripts/` estão em **[docker/DOCKER.md](docker/DOCKER.md)**.

---

### 1. Instalar dependências

```bash
pnpm install
```

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

Edite o `.env` e preencha os valores obrigatórios (veja a seção [Variáveis de ambiente](#variáveis-de-ambiente) abaixo).

### 3. Gerar o par de chaves RSA para JWT

```bash
# Gerar a chave privada (2048 bits)
openssl genrsa -out private.pem 2048

# Extrair a chave pública
openssl rsa -in private.pem -pubout -out public.pem

# Codificar em base64 e copiar para o .env
echo "JWT_PRIVATE_KEY=$(base64 -w 0 private.pem)"
echo "JWT_PUBLIC_KEY=$(base64 -w 0 public.pem)"

# Remover os arquivos PEM após copiar os valores
rm private.pem public.pem
```

### 4. Subir o ambiente com Docker

Ver **[docker/DOCKER.md](docker/DOCKER.md)** para comandos completos. Resumo:

- **Dev:** `docker compose --env-file .env -f docker/docker-compose.yml up --build`
- **Prod:** `docker compose --env-file .env -f docker/docker-compose.prod.yml up --build -d`

### 5. Aplicar migrations e seed

Com Docker (dev): `docker compose -f docker/docker-compose.yml exec app pnpm prisma migrate deploy` e depois `... exec app pnpm tsx prisma/seed.ts`. Ver [docker/DOCKER.md](docker/DOCKER.md).

Ou em desenvolvimento local (sem Docker):

```bash
pnpm prisma migrate dev
pnpm tsx prisma/seed.ts
```

O seed cria:

- **Roles**: `admin` (permissão `manage/all`) e `financeiro` (sem permissões)
- **Usuários**: `admin@fabricainfo.com` / `Admin@123456` e `financeiro@fabricainfo.com` / `Financeiro@123456`

---

## Variáveis de ambiente

| Variável                       | Obrigatória | Padrão             | Descrição                                                                                                              |
| ------------------------------ | ----------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`                     | não         | `development`      | Ambiente de execução                                                                                                   |
| `APP_PORT`                     | não         | `3333`             | Porta HTTP                                                                                                             |
| `DATABASE_URL`                 | não         | `postgresql://...` | Connection string do PostgreSQL                                                                                        |
| `JWT_PRIVATE_KEY`              | **sim**     | —                  | Chave privada RSA em base64                                                                                            |
| `JWT_PUBLIC_KEY`               | **sim**     | —                  | Chave pública RSA em base64                                                                                            |
| `JWT_ACCESS_TOKEN_EXPIRES_IN`  | não         | `1h`               | Expiração do access token                                                                                              |
| `JWT_REFRESH_TOKEN_EXPIRES_IN` | não         | `7d`               | Expiração do refresh token                                                                                             |
| `REDIS_HOST`                   | **sim**     | —                  | Host do Redis                                                                                                          |
| `REDIS_PORT`                   | **sim**     | —                  | Porta do Redis                                                                                                         |
| `REDIS_PASSWORD`               | não         | —                  | Senha do Redis (se configurada)                                                                                        |
| `REDIS_DB`                     | não         | `0`                | Índice do banco Redis                                                                                                  |
| `POSTMARK_API_KEY`             | **sim**     | —                  | API key do Postmark                                                                                                    |
| `POSTMARK_FROM_EMAIL`          | **sim**     | —                  | E-mail de origem dos disparos                                                                                          |
| `POSTMARK_FROM_NAME`           | **sim**     | —                  | Nome de origem dos disparos                                                                                            |
| `CORS_ORIGIN`                  | não         | `*`                | Origem(s) permitida(s). Use `*` em dev ou domínios separados por vírgula em produção (ex: `https://admin.example.com`) |

---

## Fluxo de autenticação

```
POST /sessions          → Retorna accessToken (body) + refreshToken (cookie HttpOnly)
POST /sessions/refresh  → Rotaciona o refreshToken (invalida o anterior via blacklist)
POST /sessions/logout   → Invalida accessToken + refreshToken na blacklist do Redis
```

- Tokens assinados com **RS256** (chave assimétrica).
- **Blacklist** armazenada no Redis com TTL igual ao tempo restante do token, garantindo que tokens revogados não ocupem espaço após expirar.
- A `JwtStrategy` verifica a blacklist em **toda** requisição autenticada.
- O `refreshToken` só trafega via cookie `HttpOnly` — nunca exposto no corpo da resposta.

---

## Endpoints

| Método | Rota                | Auth                   | Descrição                        |
| ------ | ------------------- | ---------------------- | -------------------------------- |
| `POST` | `/sessions`         | público                | Login — cria sessão              |
| `POST` | `/sessions/refresh` | público                | Renova tokens                    |
| `POST` | `/sessions/logout`  | JWT                    | Encerra sessão                   |
| `GET`  | `/users`            | JWT + CASL `read/User` | Lista usuários                   |
| `GET`  | `/health`           | público                | Liveness/readiness check         |
| `GET`  | `/queues`           | JWT (Bearer)           | Painel Bull Board — filas e jobs |
| `GET`  | `/api/docs`         | —                      | Documentação Swagger             |

O painel **Bull Board** (`/queues`) exige um access token válido no header `Authorization: Bearer <accessToken>`. No navegador, use uma extensão que injete o header ou faça login e copie o token retornado por `POST /sessions`.

### Rate limiting

O `POST /sessions` está limitado a **5 requisições por minuto** por IP. Os demais endpoints seguem o limite global de **60 requisições por minuto**.

---

## Autorização (CASL)

Permissões e roles são armazenadas no banco de dados. As permissões seguem o padrão `action/subject`:

| Action   | Subject        |
| -------- | -------------- |
| `manage` | `all` / `User` |
| `create` | `User`         |
| `read`   | `User`         |
| `update` | `User`         |
| `delete` | `User`         |

Para proteger um endpoint, use o decorator `@CheckPolicies`:

```typescript
@CheckPolicies(new ReadUserPolicyHandler())
@Get()
list() { ... }
```

---

## Arquitetura

```
src/
├── common/         # Infraestrutura transversal (auth, CASL, crypto, env, events, mail, redis, scheduler)
├── database/       # PrismaService, repositórios, audit log
├── http/           # Controllers, pipes, filters, interceptors
└── use-cases/      # Lógica de negócio (independente de framework)
```

- **Controllers** são finos: só fazem parsing HTTP e delegam para use-cases.
- **Use-cases** só conhecem abstrações (repositórios e serviços via injeção de dependência).
- **Repositórios** têm uma classe abstrata e uma implementação Prisma — permite trocar ou testar sem banco.
- **Audit log** via Prisma Extension + AsyncLocalStorage: intercepta todas as operações de escrita automaticamente, sem poluir use-cases ou repositórios.

---

## Scripts

```bash
# Desenvolvimento
pnpm start:dev       # watch mode com SWC

# Build + produção
pnpm build
pnpm start:prod

# Testes
pnpm test            # unitários (vitest)
pnpm test:watch      # unitários em watch
pnpm test:cov        # cobertura
pnpm test:e2e        # E2E (cria schema isolado no PostgreSQL)

# Qualidade
pnpm lint            # ESLint com fix
pnpm format          # Prettier
```

---

## Testes

**Unitários** usam fakes/stubs sem dependências externas:

- `FakeEncrypter` / `FakeHasher` para criptografia
- `InMemoryUsersRepository` para persistência
- `makeFakeEnvService` para variáveis de ambiente

**E2E** rodam em ambiente isolado:

- **Um schema PostgreSQL por arquivo de teste:** o `test/setup-e2e.ts` gera um schema com UUID, aplica as migrations nele e faz `DROP SCHEMA` no `afterAll`. Não há compartilhamento de dados entre arquivos.
- **Redis:** o setup executa `FLUSHDB` no `beforeAll` de cada arquivo, e recomenda-se usar um `REDIS_DB` dedicado nos testes (ex.: `REDIS_DB=1` em `.env.test`) para não misturar com o Redis de desenvolvimento. Veja `.env.test.example`.
- **Seeds:** testes que dependem de usuários/roles (login, listagem, etc.) devem chamar `seedDatabase()` do `test/helpers/e2e-app.helper.ts` no `beforeAll` do próprio arquivo, **depois** que o setup já tiver rodado (a app pode ser criada antes ou depois do seed, desde que use o mesmo `DATABASE_URL`).

Para rodar os E2E, use o mesmo `.env` (com `DATABASE_URL`, Redis e demais variáveis). Opcionalmente, crie um `.env.test` (por exemplo a partir de `.env.test.example`): o `test/setup-e2e.ts` carrega `.env` e depois `.env.test` (com override), permitindo sobrescrever variáveis só para testes.

---

## Collection Insomnia

Importe o arquivo `api/collection.json` no Insomnia para ter os endpoints pré-configurados. O script `afterResponseScript` do login salva o `accessToken` automaticamente na variável de ambiente `access_token`.
