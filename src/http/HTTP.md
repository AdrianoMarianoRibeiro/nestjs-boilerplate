# Módulos HTTP

Documentação da camada HTTP em `src/http`: controllers, schemas, pipes, filters, interceptors e como aplicá-los.

---

## Índice

1. [Visão geral](#visão-geral)
2. [Componentes](#componentes)
3. [Como aplicar](#como-aplicar)
4. [Padrões](#padrões)

---

## Visão geral

A pasta `http` concentra a **API REST**: módulo Nest com Fastify, controllers por versão (v1), schemas Zod para validação de body/query, pipe de validação, filter de exceções, interceptors (logging) e documentação por controller (decorators para Swagger/OpenAPI). Use-cases são injetados nos controllers; a camada HTTP não contém regras de negócio.

**Regra:** Um controller por recurso; rotas agrupadas por versão (`/v1/...` ou prefixo explícito); validação via Zod + `ZodValidationPipe`.

---

## Componentes

### 1. HttpModule (`http.module.ts`)

- **Responsabilidade:** Agregar todos os controllers, importar módulos common e database, registrar use-cases como providers, configurar Terminus (health), LoggingInterceptor e health indicators (Prisma, Redis).
- **Uso:** Importado pelo `AppModule`; novos controllers e use-cases são declarados aqui.

### 2. Controllers (`controllers/v1/`)

- **Responsabilidade:** Mapear rotas HTTP para use-cases; definir status codes, cookies e headers; aplicar decorators de documentação e `@Public()` quando necessário.
- **Estrutura:** `v1/auth/` (sessions, logout, refresh, forgot/reset password), `v1/user/` (users), `v1/health/` (health).
- **Arquivos por controller:** `<recurso>.controller.ts`, `<recurso>.docs.ts` (decorators de documentação).

### 3. Schemas (`schemas/`)

- **Responsabilidade:** Definir schemas Zod para body (e eventualmente query/params); exportar tipo inferido e pipe de validação reutilizável.
- **Arquivos:** `authenticate.schema.ts`, `forgot-password.schema.ts`, `reset-password.schema.ts`, etc.
- **Uso:** No controller: `@UsePipes(schemaValidationPipe)` e `@Body() body: BodySchemaType`.

### 4. Pipes (`pipes/`)

- **Responsabilidade:** `ZodValidationPipe` — valida payload com Zod e lança `BadRequestException` com erros formatados (zod-validation-error).
- **Uso:** Instanciar com um schema: `new ZodValidationPipe(meuSchema)`; usar no controller com `@UsePipes(...)`.

### 5. Filters (`filters/`)

- **Responsabilidade:** `HttpExceptionFilter` — captura exceções, define status (HttpException ou 500), loga request e envia resposta padronizada.
- **Uso:** Registrado globalmente no `AppModule` com `APP_FILTER`.

### 6. Interceptors (`interceptors/`)

- **Responsabilidade:** `LoggingInterceptor` — loga método, URL, status e tempo de resposta; define `__startTime` no request para o filter calcular duração.
- **Uso:** Registrado no `HttpModule` com `APP_INTERCEPTOR`.

### 7. Health (`controllers/v1/health/`)

- **Responsabilidade:** Endpoint `/health` com Terminus; usa `PrismaHealthIndicator` e `RedisHealthIndicator`; rota `@Public()`.

---

## Como aplicar

### Novo controller

1. Criar `controllers/v1/<recurso>/<recurso>.controller.ts` com rotas e injeção do use-case.
2. Criar `controllers/v1/<recurso>/<recurso>.docs.ts` com decorators de documentação (Swagger).
3. Registrar o controller e o use-case no `HttpModule` (controllers e providers).

### Nova rota com body validado

1. Criar schema em `schemas/<nome>.schema.ts` (Zod) e exportar tipo + pipe:
   ```ts
   const bodySchema = z.object({ ... });
   export type BodySchema = z.infer<typeof bodySchema>;
   export const bodyValidationPipe = new ZodValidationPipe(bodySchema);
   ```
2. No controller: `@UsePipes(bodyValidationPipe)`, `@Body() body: BodySchema`, e chamar o use-case com `body`.

### Rotas públicas

- Usar `@Public()` do `@/common/auth/public.decorator` para rotas que não exigem JWT (login, forgot password, health, etc.).

### Throttle em rota sensível

- Usar `@Throttle({ default: { ttl: 60_000, limit: 5 } })` do `@nestjs/throttler` (ex.: login).

### Resposta com cookie

- Usar `@Res({ passthrough: true }) res: FastifyReply` e `res.setCookie(...)` quando precisar definir cookie (ex.: refreshToken).

---

## Padrões

- **Controllers:** Finos; apenas chamada ao use-case e formatação da resposta; sem lógica de negócio.
- **Schemas:** Um arquivo por fluxo/rota quando o body for específico; reutilizar pipe por schema; usar `.strip()` no pipe quando quiser remover campos extras.
- **Validação:** Sempre Zod + `ZodValidationPipe` para body; erros expostos via filter com formato consistente.
- **Exceções:** Use-cases lançam exceções que estendem `HttpException` (ex.: `WrongCredentialsError` → 401); o filter trata e envia status/body corretos.
- **Documentação:** Manter arquivo `.docs.ts` por controller com decorators que descrevem rotas e payloads para geração de OpenAPI.
- **E2E:** Testes e2e dos controllers ficam em `*.controller.e2e-spec.ts` ao lado do controller ou em pasta dedicada; usar helpers de `test/helpers/e2e-app.helper.ts`.

---

## Estrutura de pastas (referência)

```
src/http/
├── controllers/
│   └── v1/
│       ├── auth/           # sessions, logout, refresh, forgot, reset
│       ├── user/            # users
│       └── health/          # health
├── schemas/                 # Zod schemas e pipes exportados
├── pipes/
│   └── zod-validation.pipe.ts
├── filters/
│   └── http-exception.filter.ts
├── interceptors/
│   └── logging.interceptor.ts
├── http.module.ts
└── HTTP.md                  # Este arquivo
```
