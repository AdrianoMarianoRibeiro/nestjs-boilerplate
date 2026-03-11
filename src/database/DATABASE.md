# Módulos Database

Documentação da camada de persistência em `src/database`: responsabilidades, como aplicar e padrões a seguir.

---

## Índice

1. [Visão geral](#visão-geral)
2. [Componentes](#componentes)
3. [Como aplicar](#como-aplicar)
4. [Padrões](#padrões)

---

## Visão geral

A pasta `database` concentra **acesso a dados**: Prisma (PostgreSQL), repositórios abstratos, stores (ex.: tokens de reset em Redis), auditoria de escritas e health checks. O `DatabaseModule` é importado por `HttpModule`, `CaslModule` e outros que precisam de repositórios ou do `PrismaService`.

**Regra:** Contratos (abstract classes) ficam em `database`; implementações Prisma/Redis em subpastas; tipos compartilhados em `repositories/types/`.

---

## Componentes

### 1. Prisma (`prisma.service.ts`)

- **Responsabilidade:** Cliente Prisma com adapter PostgreSQL e extensão de auditoria; ciclo de vida `onModuleInit` / `onModuleDestroy`.
- **Uso:** Injetar `PrismaService` em repositórios Prisma e em health indicator; não usar diretamente em use-cases — preferir repositórios.

### 2. Repositórios (`repositories/`)

- **Responsabilidade:** Abstrair leitura/escrita por entidade. Contrato abstrato (ex.: `UsersRepository`) e implementação Prisma (ex.: `PrismaUsersRepository`).
- **Arquivos principais:**
  - `users.repository.ts` — interface abstrata
  - `prisma/users.prisma.repository.ts` — implementação com Prisma
  - `types/user.type.ts` — tipo `UserWithRole` (payload com role)
- **Uso:** Use-cases injetam a interface (ex.: `UsersRepository`); o módulo registra `{ provide: UsersRepository, useClass: PrismaUsersRepository }`.

### 3. Stores (`stores/`)

- **Responsabilidade:** Armazenamento temporário/volátil (ex.: token de reset de senha com TTL). Contrato abstrato e implementação Redis.
- **Arquivos principais:**
  - `password-reset-token.store.ts` — interface abstrata (`set`, `getUserId`, `delete`)
  - `redis/redis-password-reset-token.store.ts` — implementação com `RedisService`
- **Uso:** Use-cases injetam `PasswordResetTokenStore`; em testes, usar implementação in-memory (ex.: `InMemoryPasswordResetTokenStore` em `test/`).

### 4. Auditoria (`audit/`)

- **Responsabilidade:** Registrar em `AuditLog` todas as operações de escrita (create, update, delete, upsert, createMany, updateMany, deleteMany); contexto de usuário, IP e user-agent via `AsyncLocalStorage`.
- **Arquivos principais:**
  - `audit.context.ts` — `auditStorage` (AsyncLocalStorage) e `getAuditContext()`
  - `audit.extension.ts` — extensão Prisma que intercepta queries e grava audit log (com redação de campos sensíveis, ex.: `password`)
  - `audit.interceptor.ts` — interceptor HTTP que preenche o contexto (userId, userIp, userAgent) antes do handler
- **Uso:** O interceptor é registrado globalmente no `AppModule`; a extensão é aplicada no construtor do `PrismaService`. Não é necessário usar diretamente em use-cases.

### 5. Health (`prisma.health.indicator.ts`)

- **Responsabilidade:** Indicador de saúde do banco para o endpoint `/health` (Terminus).
- **Uso:** Registrado como provider no `HttpModule` e referenciado no `HealthController`.

---

## Como aplicar

### Novo repositório

1. Criar a interface abstrata em `repositories/<entidade>.repository.ts` com métodos necessários.
2. Criar tipo de retorno em `repositories/types/<entidade>.type.ts` se precisar de payload com relações (ex.: `UserWithRole`).
3. Implementar em `repositories/prisma/<entidade>.prisma.repository.ts` usando `PrismaService`.
4. No `DatabaseModule`: `providers: [{ provide: EntidadeRepository, useClass: PrismaEntidadeRepository }]` e `exports: [EntidadeRepository]`.

### Nova store (cache/token temporário)

1. Criar interface abstrata em `stores/<nome>.store.ts`.
2. Implementar em `stores/redis/redis-<nome>.store.ts` usando `RedisService` (prefixo de chave, TTL).
3. Registrar no `DatabaseModule` com `useClass` da implementação Redis e exportar a interface.

### Usar repositório ou store em use-case

```ts
constructor(
  private usersRepository: UsersRepository,
  private passwordResetTokenStore: PasswordResetTokenStore,
) {}
```

---

## Padrões

- **Repositórios:** Uma interface por agregação/entidade; métodos assíncronos e tipados; implementação Prisma em `repositories/prisma/`; tipos compartilhados em `repositories/types/`.
- **Stores:** Interface com métodos claros (ex.: `set`, `get`, `delete`); implementação Redis com prefixo de chave para evitar colisões; TTL quando for dado temporário.
- **Prisma:** Acesso ao banco apenas em repositórios e no health indicator; usar `PrismaService` estendido (com audit), não criar outro cliente.
- **Auditoria:** Não desativar em produção; campos sensíveis devem estar em `SENSITIVE_FIELDS` em `audit.extension.ts`; o interceptor deve rodar após autenticação para preencher `userId`.
- **Testes:** Implementações in-memory de repositórios e stores ficam em `test/` (ex.: `InMemoryUsersRepository`, `InMemoryPasswordResetTokenStore`) e são usadas em testes unitários de use-cases.

---

## Estrutura de pastas (referência)

```
src/database/
├── audit/                    # Context, extension, interceptor
├── repositories/
│   ├── types/                # Tipos (ex.: user.type.ts)
│   ├── *.repository.ts       # Interfaces abstratas
│   └── prisma/               # Implementações Prisma
├── stores/
│   ├── *.store.ts            # Interfaces abstratas
│   └── redis/                # Implementações Redis
├── prisma.service.ts
├── prisma.health.indicator.ts
├── database.module.ts
└── DATABASE.md               # Este arquivo
```
