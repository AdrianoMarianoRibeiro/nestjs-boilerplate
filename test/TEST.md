# Test

Documentação da pasta `test`: setup e2e, helpers, fakes, repositórios in-memory e padrões de teste.

---

## Índice

1. [Visão geral](#visão-geral)
2. [Componentes](#componentes)
3. [Como aplicar](#como-aplicar)
4. [Padrões](#padrões)

---

## Visão geral

A pasta `test` concentra **recursos compartilhados entre testes**: setup global para e2e (banco, Redis, schemas), helpers para criar app e2e e fazer login, fakes para interfaces de infraestrutura (criptografia, env, event emitter), repositórios e stores in-memory, e factories para construir entidades em testes. Os testes unitários (spec) ficam ao lado do código em `src/`; os e2e ficam em `src/http/controllers/.../*.e2e-spec.ts` e usam os helpers e o setup desta pasta.

**Regra:** Nada em `test/` deve ser importado em produção (`src/`); usar apenas em specs e em arquivos de teste e2e.

---

## Componentes

### 1. Setup E2E (`setup-e2e.ts`)

- **Responsabilidade:** Configurar ambiente antes/depois dos testes e2e: carregar `.env` e `.env.test`, criar schema PostgreSQL isolado por run (UUID), rodar migrations nesse schema, flush do Redis, e limpeza (drop schema) no `afterAll`.
- **Uso:** Configurado no Vitest (ou Jest) como setup file para testes e2e; garante `DATABASE_URL` apontando para o schema isolado e Redis limpo.
- **Requisitos:** `DATABASE_URL` definido; Prisma e Redis disponíveis.

### 2. Helpers E2E (`helpers/e2e-app.helper.ts`)

- **Responsabilidade:**
  - `createE2eApp()` — cria aplicação Nest (Fastify), registra cookie, hook de content-type e retorna `app` e instância Fastify para `inject()`.
  - `seedDatabase()` — executa seeds (permissions, roles, users) no banco do `DATABASE_URL` atual.
  - `login(fastify, email, password)` — POST em `/sessions` e retorna `accessToken` e `refreshToken` (extraído do cookie).
  - `authHeaders(accessToken)`, `cookieHeaderForRefresh(refreshToken)` — headers para requisições autenticadas.
  - `injectWithAuth(fastify, method, url, accessToken, options)` — injeta requisição já com Bearer token.
  - `getJsonBody<T>(res)` — tipagem para `res.json()`.
  - `registerContentTypeHook(app)` — define content-type JSON quando há body e não foi informado.
- **Uso:** Nos `*.controller.e2e-spec.ts`: `beforeAll` com `seedDatabase` e `createE2eApp`; testes usam `fastify.inject()`, `login()`, `getJsonBody`, etc.

### 3. Fakes (`cryptography/`, `env/`, `events/`)

- **Responsabilidade:** Implementações falsas de interfaces para testes unitários, sem I/O nem configuração real.
  - **fake-hasher.ts** — implementa `HashGenerator` e `HashComparer`: hash = `plain + '-hashed'`, compare verifica esse sufixo.
  - **fake-encrypter.ts** — implementa `Encrypter`: encrypt/verify simulado (ex.: payload em base64 ou token fixo).
  - **fake-env.service.ts** — implementa ou simula `EnvService` com valores controlados.
  - **fake-event-emitter.ts** — simula `EventEmitter2` para não disparar listeners reais.
- **Uso:** Em `*.use-case.spec.ts`, prover esses fakes no módulo de teste ou sobrescrever providers.

### 4. Repositórios in-memory (`repositories/`)

- **Responsabilidade:** Implementar as interfaces de repositório (ex.: `UsersRepository`) com array em memória para testes rápidos e determinísticos.
  - **in-memory-users.repository.ts** — `InMemoryUsersRepository` com `add()`, `findById()`, `findByEmail()`, `updatePassword()`.
- **Uso:** Em testes unitários de use-cases; registrar como provider no lugar de `PrismaUsersRepository`.

### 5. Stores in-memory (`stores/`)

- **Responsabilidade:** Implementar stores (ex.: `PasswordResetTokenStore`) em memória para testes.
  - **in-memory-password-reset-token.store.ts** — armazena token → userId com TTL simulado (ou ignorado em testes síncronos).
- **Uso:** Em testes unitários de use-cases que usam reset de senha.

### 6. Factories (`factories/`)

- **Responsabilidade:** Criar entidades com dados padrão e overrides para evitar repetição e deixar testes legíveis.
  - **make-user.factory.ts** — `makeUser(overrides?)` retorna `UserWithRole` com valores default (nome, email único, role admin, etc.).
- **Uso:** Em specs: `const user = makeUser({ email: 'x@y.com' }); inMemoryRepo.add(user);`.

---

## Como aplicar

### Teste unitário de use-case

1. Usar fakes: `FakeHasher`, `FakeEncrypter`, `FakeEnvService` (ou mock de EnvService).
2. Usar `InMemoryUsersRepository` (e `add()` com dados de `makeUser`) ou `InMemoryPasswordResetTokenStore` quando o use-case depender deles.
3. Instanciar o use-case com as dependências fakes/in-memory ou criar um módulo de teste com esses providers.
4. Chamar `execute()` e fazer `expect` no retorno ou em exceções (`expect(...).rejects.toThrow(AlgumError)`).

### Teste e2e de controller

1. Garantir que o setup e2e está configurado no Vitest (arquivo de setup apontando para `test/setup-e2e.ts`).
2. Em `beforeAll`: `await seedDatabase(); ({ app, fastify } = await createE2eApp());`.
3. Em `afterAll`: `await app?.close();`.
4. Para rotas autenticadas: `const { accessToken } = await login(fastify, email, password);` e usar `authHeaders(accessToken)` ou `injectWithAuth(...)`.
5. Assertar status e body: `expect(res.statusCode).toBe(201); const body = getJsonBody<MeuTipo>(res); expect(body).toMatchObject({ ... });`.

### Novo fake

1. Criar em `test/<domínio>/fake-<nome>.ts`.
2. Implementar a interface usada em produção (ex.: `Encrypter`, `HashComparer`).
3. Comportamento mínimo e determinístico (sem randomness nem I/O).

### Nova factory

1. Criar em `test/factories/make-<entidade>.ts`.
2. Função que recebe `Partial<Entidade>` e retorna entidade completa com defaults; usar `randomUUID()` ou similar para unicidade quando necessário.

---

## Padrões

- **Isolamento e2e:** Um schema PostgreSQL por execução de suite; Redis em flush antes dos testes; seeds rodam no mesmo schema.
- **Helpers centralizados:** Não duplicar criação de app, login ou headers; usar sempre os helpers de `e2e-app.helper.ts`.
- **Fakes determinísticos:** Comportamento previsível (ex.: mesmo plain sempre mesmo hash) para asserts estáveis.
- **Factories com defaults:** Valores que satisfaçam constraints (email único, role existente, etc.); overrides apenas para o que o teste precisa.
- **Nomenclatura:** `fake-*` para implementações de interface; `in-memory-*` para repositórios/stores; `make-*` para factories; `*e2e-spec.ts` ou `*.controller.e2e-spec.ts` para e2e.

---

## Estrutura de pastas (referência)

```
test/
├── setup-e2e.ts                    # Setup global e2e (DB + Redis)
├── helpers/
│   └── e2e-app.helper.ts           # createE2eApp, seedDatabase, login, authHeaders, ...
├── cryptography/
│   ├── fake-hasher.ts
│   └── fake-encrypter.ts
├── env/
│   └── fake-env.service.ts
├── events/
│   └── fake-event-emitter.ts
├── repositories/
│   └── in-memory-users.repository.ts
├── stores/
│   └── in-memory-password-reset-token.store.ts
├── factories/
│   └── make-user.factory.ts
└── TEST.md                         # Este arquivo
```
