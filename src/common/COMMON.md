# Módulos Common

Documentação dos módulos compartilhados em `src/common`: responsabilidades, como aplicá-los e padrões a seguir.

---

## Índice

1. [Visão geral](#visão-geral)
2. [Módulos](#módulos)
3. [Como aplicar](#como-aplicar)
4. [Padrões](#padrões)

---

## Visão geral

A pasta `common` concentra **módulos NestJS reutilizáveis** usados em toda a aplicação: env, auth, CASL, cryptography, Redis, queue, mail, schedule e events. Eles são importados no `AppModule` e em módulos de domínio (ex.: `HttpModule`, `DatabaseModule`).

**Regra:** dependências entre módulos common usam o alias `@/common/...`; outros módulos importam os common pelo mesmo alias.

---

## Módulos

### 1. Env (`env/`)

- **Responsabilidade:** Carregar e validar variáveis de ambiente com Zod; expor `EnvService` de forma tipada e global.
- **Arquivos principais:** `env.ts` (schema), `env.service.ts`, `env.module.ts`.
- **Uso:** Qualquer módulo que precise de config (porta, URLs, chaves) importa `EnvModule` e injeta `EnvService`. O módulo é **global** (`isGlobal: true`).

### 2. Auth (`auth/`)

- **Responsabilidade:** Autenticação JWT (estratégia Passport), guard global, blacklist de tokens (Redis), decorators `@Public()` e `@CurrentUser()`.
- **Arquivos principais:** `jwt.strategy.ts`, `jwt-auth.guard.ts`, `token-blacklist.service.ts`, `public.decorator.ts`, `current-use.decorator.ts`, `auth.module.ts`.
- **Dependências:** `EnvModule`, `CryptographyModule`, `RedisModule`.
- **Uso:** Rotas são protegidas por padrão; use `@Public()` em controllers para rotas públicas; use `@CurrentUser()` para obter o payload do usuário autenticado.

### 3. CASL (`casl/`)

- **Responsabilidade:** Autorização baseada em permissões (RBAC): construção de abilities a partir de roles/permissions no banco e guard que aplica políticas nos endpoints.
- **Arquivos principais:** `casl-ability.factory.ts`, `policies.guard.ts`, `check-policies.decorator.ts`, `actions.enum.ts`, `casl.types.ts`, políticas em `policies/user/`.
- **Dependências:** `DatabaseModule`.
- **Uso:** Em controllers, use `@CheckPolicies(...handlers)` para exigir que o usuário tenha permissão; handlers implementam `IPolicyHandler` ou são callbacks `(ability) => boolean`.

### 4. Cryptography (`cryptography/`)

- **Responsabilidade:** Abstrações para hash (bcrypt) e JWT (RS256); injeção via tokens `Encrypter`, `HashGenerator`, `HashComparer`.
- **Arquivos principais:** `encrypter.ts`, `hash-generator.ts`, `hash-comparer.ts`, `jwt/jwt-encrypter.ts`, `bcrypt/bcrypt-hasher.ts`, `cryptography.module.ts`.
- **Dependências:** `EnvModule`, `JwtModule` (Nest).
- **Uso:** Use-cases de auth e reset de senha injetam `Encrypter`, `HashComparer`, `HashGenerator`; em testes, use fakes que implementam as mesmas interfaces.

### 5. Redis (`redis/`)

- **Responsabilidade:** Cliente Redis (BullMQ/Redis) e health indicator para o Redis.
- **Arquivos principais:** `redis.service.ts`, `redis.module.ts`, `redis.health.indicator.ts`.
- **Dependências:** `EnvModule`.
- **Uso:** Serviços que precisam de cache ou filas (ex.: blacklist de tokens, stores de reset token) importam `RedisModule` e injetam `RedisService`.

### 6. Queue (`queue/`)

- **Responsabilidade:** Configuração do BullMQ (Redis), registro de filas e integração com Bull Board.
- **Arquivos principais:** `queue.module.ts`, `queue.constants.ts` (nomes das filas, ex.: `MAILS`).
- **Dependências:** `EnvModule`.
- **Uso:** Módulos que enfileiram ou processam jobs importam `QueueModule` e usam `QUEUE_NAMES` para `@InjectQueue(...)`; producers/processors ficam em módulos de domínio (ex.: Mail).

### 7. Mail (`mail/`)

- **Responsabilidade:** Envio de e-mails (Postmark), producers e processors para welcome e reset de senha.
- **Arquivos principais:** `mail.service.ts`, `mail.module.ts`, `producers/*.ts`, `processors/*.ts`.
- **Dependências:** `EnvModule`, `QueueModule`.
- **Uso:** Use-cases chamam `WelcomeProducer` ou `ResetPasswordProducer`; novos tipos de e-mail = novo producer + processor + job name na fila `MAILS`.

### 8. Schedule (`schedule/`)

- **Responsabilidade:** Tarefas agendadas (cron/timeout) via `@nestjs/schedule`.
- **Arquivos principais:** `schedule.module.ts`, `schedule.service.ts`.
- **Uso:** Serviços com `@Cron()` ou `@Timeout()` são registrados como providers no módulo; lógica de negócio deve ficar em use-cases ou serviços de domínio, o schedule apenas dispara.

### 9. Events (`events/`)

- **Responsabilidade:** Eventos em memória com `@nestjs/event-emitter` (eventos de domínio, ex.: `user.created`, `user.logged-in`).
- **Arquivos principais:** `events.module.ts`, `classes/*.events.ts`, `listeners/*.listener.ts`.
- **Uso:** Em use-cases, injete `EventEmitter2` e emita com `eventEmitter.emit('user.created', new UserCreatedEvent(...))`; listeners usam `@OnEvent('user.created')` e ficam em `common/events` ou em módulos de domínio conforme convenção do projeto.

---

## Como aplicar

### Importar um módulo common

No módulo que precisa do recurso:

```ts
import { EnvModule } from "@/common/env/env.module";

@Module({
  imports: [EnvModule],
  // ...
})
export class MeuModulo {}
```

### Rotas públicas (Auth)

```ts
import { Public } from "@/common/auth/public.decorator";

@Public()
@Post("login")
async login() { ... }
```

### Usuário autenticado no controller

```ts
import { CurrentUser } from "@/common/auth/current-use.decorator";

@Get("me")
async me(@CurrentUser() user: UserPayload) {
  return user;
}
```

### Autorização com CASL

```ts
import { CheckPolicies } from "@/common/casl/check-policies.decorator";
import { ReadUserPolicyHandler } from "@/common/casl/policies/user/read-user.policy";

@CheckPolicies(new ReadUserPolicyHandler())
@Get()
async list() { ... }
```

### Nova política CASL

1. Criar handler em `casl/policies/<subject>/` implementando `IPolicyHandler`.
2. Usar `Action` de `casl/actions.enum.ts` e subject de `casl.types.ts` (`AppSubjects`).
3. Registrar permissões no banco (role ↔ permission com `action` e `subject`).

### Nova fila / job (Queue + Mail ou outro domínio)

1. Adicionar nome em `queue/queue.constants.ts` se for nova fila.
2. Registrar a fila em `QueueModule` com `BullModule.registerQueue({ name: ... })`.
3. Criar producer (injeta `@InjectQueue(NOME)` e chama `queue.add('jobName', payload)`).
4. Criar processor com `@Processor(NOME)` e método com `@Process('jobName')`.
5. Registrar producer e processor no módulo de domínio (ex.: `MailModule`).

### Variáveis de ambiente

1. Adicionar campo no schema em `env/env.ts` com `zod` (tipo e default se opcional).
2. Usar `EnvService.get('VAR_NAME')` nos serviços que precisam do valor.

---

## Padrões

- **Imports:** Sempre usar alias `@/common/...` para módulos common.
- **Módulos:** Um módulo common por pasta; exportar apenas o que for contrato público (services, decorators, constantes).
- **Guards/globals:** Auth e CASL registram guards globais via `APP_GUARD`; rotas públicas são exceção com `@Public()`.
- **Testes:** Abstrações (ex.: `Encrypter`, `HashComparer`) têm fakes em `test/`; módulos common podem ser mockados ou importados conforme necessidade do teste.
- **Eventos:** Nomes no formato `resource.action` (ex.: `user.created`); classes de evento em `events/classes/`; listeners em `events/listeners/` ou no módulo de domínio.
- **Filas:** Um nome de fila por “tipo” (ex.: `MAILS`); jobs dentro da fila identificados por nome (ex.: `welcome`, `reset-password`); retries e backoff configurados em `QueueModule`.
- **Env:** Nunca acessar `process.env` diretamente; usar sempre `EnvService` após validação no schema.
- **CASL:** Novos subjects devem ser adicionados em `casl.types.ts` (`AppSubjects`) e as permissões correspondentes no banco; políticas devem ser classes reutilizáveis ou callbacks simples.

---

## Estrutura de pastas (referência)

```
src/common/
├── auth/           # JWT, guards, decorators, token blacklist
├── casl/           # Ability factory, policies guard, policies/user
├── cryptography/   # Encrypter, Hash*, JWT/Bcrypt implementations
├── env/            # Schema Zod, EnvService, EnvModule
├── events/         # EventEmitter, classes/*.events, listeners/*.listener
├── mail/           # MailService, producers, processors
├── queue/          # BullMQ config, queue constants
├── redis/          # RedisService, health indicator
├── schedule/       # ScheduleModule, SchedulerService
└── COMMON.md       # Este arquivo
```
