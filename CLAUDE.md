# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

RESTful API for a clothing store management system built with NestJS, Prisma, and PostgreSQL. The system implements multi-tenancy through `customerLicenseId` isolation, allowing multiple clients to use the same application with segregated data.

## Tech Stack

- **NestJS 11**: Node.js framework with Fastify adapter
- **Prisma 7**: ORM with PostgreSQL adapter
- **PostgreSQL 17**: Database with UUID v7 support
- **TypeScript**: Strict typing throughout
- **JWT + RBAC**: Authentication and role-based authorization
- **Swagger**: API documentation at `/docs`

## Development Commands

### Setup

```bash
# First-time setup
pnpm setup

# Fresh reset (drops DB and reseeds)
pnpm setup:fresh
```

### Running the Application

```bash
# Development with hot-reload
pnpm start:dev

# Production build and start
pnpm build
pnpm start:prod

# Debug mode
pnpm start:debug
```

### Database (Prisma)

```bash
# Generate Prisma client after schema changes
pnpm prisma:generate

# Create migration (auto-generates and applies)
pnpm prisma:migrate

# Create migration without applying
pnpm prisma:migrate:create

# Apply migrations (production)
pnpm prisma:migrate:deploy

# Push schema without migration (dev only)
pnpm prisma:sync

# Check migration status
pnpm prisma:status

# Seed database
pnpm prisma:seed

# Reset DB (drops, recreates, seeds)
pnpm prisma:reset

# Database GUI
pnpm prisma:studio
```

### Testing

```bash
# Unit tests
pnpm test

# Watch mode
pnpm test:watch

# Coverage report
pnpm test:cov

# E2E tests
pnpm test:e2e

# Debug tests
pnpm test:debug
```

### Code Quality

```bash
# Lint and auto-fix
pnpm lint

# Format code
pnpm format

# Type-check without emitting
pnpm typecheck
```

## Architecture

This project follows **Clean Architecture** with strict layer separation:

### Layer Structure (per module)

```
src/modules/{module}/
├── entities/          # Domain entities (business objects)
├── dto/              # Data Transfer Objects (validation)
├── repositories/     # Data access layer (Prisma queries)
├── use-cases/        # Business logic (one per operation)
├── mappers/          # Response transformation + HATEOAS links
├── {module}.controller.ts
└── {module}.module.ts
```

### Naming Conventions (Strictly Enforced)

- **Repositories**: `*Repository` - Data access only
- **Use Cases**: `*UseCase` - Business logic (one per operation, always create)
- **Services**: `*Service` - External services only (NOT for internal business logic)
- **Mappers**: `*Mapper` - Transform entities to API responses
- **Controllers**: `*Controller` - HTTP layer
- **Interfaces**: `I*`

### Flow Pattern

```
Controller → UseCase → Repository → Prisma
     ↓          ↓
  Mapper ← Entity
```

1. **Controller** receives HTTP request, validates DTO
2. **UseCase** contains business logic, receives `currentUser: UserEntity`
3. **Repository** executes Prisma queries
4. **Entity** represents domain object
5. **Mapper** transforms entity to API response with HATEOAS links

## Multi-Tenancy Implementation

All business entities (categories, products, stock, cashier, sales) are isolated by `customerLicenseId`:

### Pattern in UseCases

```typescript
async execute(dto: CreateDto, currentUser: UserEntity): Promise<Entity> {
  const customerLicenseId = currentUser.customerLicenseId;

  if (!customerLicenseId) {
    throw new CustomException({
      message: 'Atenção!',
      statusCode: HttpStatus.FORBIDDEN,
      data: 'Usuário não está associado a nenhuma licença de cliente',
    });
  }

  // Always pass customerLicenseId to repository
  return this.repository.create({ ...dto, customerLicenseId });
}
```

### Pattern in Repositories

```typescript
async findAll(customerLicenseId: bigint): Promise<Entity[]> {
  const records = await this.prisma.model.findMany({
    where: {
      deletedAt: null,
      customerLicenseId  // Always filter by license
    },
  });
  return records.map(record => new Entity(record));
}
```

### Pattern in Controllers

```typescript
@Get()
async findAll(@AuthUser() currentUser: UserEntity) {
  const items = await this.findAllUseCase.execute(currentUser);
  return ResponseApiMapper.toResponse({
    statusCode: HttpStatus.OK,
    message: 'Operação realizada com sucesso!',
    data: {
      items: items.map(item => ItemMapper.toResponse(item)),
      _links: ItemMapper.toLinksDefault()._links,
    },
  });
}
```

## Key Architectural Patterns

### Soft Delete

All entities use `deletedAt` for logical deletion. Never hard delete records.

### HATEOAS

All API responses include `_links` for navigation. Mappers in `src/modules/{module}/mappers/` handle this.

### Swagger Documentation

Create decorators in `src/common/decorators/docs/swagger/{module}.decorator.ts` for each controller method:

- Explain how to use the API
- Document parameters (query, path, body)
- Document responses and error codes
- Specify HTTP methods and status codes

### Global Guards (Applied in Order)

1. `ThrottlerGuard` - Rate limiting
2. `JwtAuthGuard` - JWT authentication (use `@Public()` to skip)
3. `RolesGuard` - RBAC authorization (use `@Roles()` decorator)
4. `LicenseGuard` - License validation

### Exception Handling

Use `CustomException` throughout:

```typescript
throw new CustomException({
  message: 'Atenção!',
  statusCode: HttpStatus.CONFLICT,
  data: 'Detailed error message here',
});
```

## Common Patterns

### Variable Naming

Use fully descriptive names, never abbreviations:

- ✅ `permissions as permission`
- ❌ `permissions as p`

### BigInt Handling

Prisma returns `bigint` for IDs. The `BigIntInterceptor` automatically converts to strings in responses.

### Password Hashing

Use `BcryptService` from `modules/auth/service/bcrypt.service.ts`

### User Context

Get current user via `@AuthUser()` decorator (defined in `src/common/decorators/user-auth.decorator.ts`)

## Module Structure Example

Modules are in `src/modules/`:

- `auth` - Login, JWT strategy
- `users` - User CRUD, roles
- `customers` - Customer management
- `customer-license` - License (tenant) management
- `license` - License key management
- `categories` - Product categories
- `products` - Product catalog
- `stock` - Inventory movements
- `cashier` - Cash register sessions
- `sales` - Sales transactions

## Environment Variables

See `.env` for configuration. Key variables:

- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - JWT signing key
- `PORT` - Server port (default: 3335)
- `API_PREFIX` - API path prefix (default: api/v1)

## Database Schema Notes

- All entities use `uuid` (v7) as alternative identifier for public APIs
- `id` (bigint) is internal auto-increment primary key
- All foreign keys reference `id`, not `uuid`
- Unique constraints are composite with `customerLicenseId` for tenant isolation

## API Documentation

- **Swagger UI**: http://localhost:3335/docs
- **Postman Collection**: `docs/API_CLOTHING_STORE.postman_collection.json`
- All documentation must be in Brazilian Portuguese

## Important Files

- `prisma/schema.prisma` - Database schema
- `src/main.ts` - Application bootstrap, Swagger setup
- `src/app.module.ts` - Root module with global guards
- `src/common/prisma/prisma.service.ts` - Prisma client singleton
- `REFACTORING_CUSTOMER_LICENSE_TRACKING.md` - Multi-tenancy refactoring progress
- `AGENTS.md` - Business rules and principles

# Projeto: API Clothing Store

API RESTful para gerenciamento de loja de roupas.

## Tecnologias Utilizadas

- **pnpm**: Gerenciador de pacotes.
- **NestJS 11**: Framework Node.js para construção de aplicações eficientes e escaláveis.
- **Prisma**: ORM moderno para Node.js e TypeScript.
- **PostgreSQL**: Banco de dados relacional de código aberto.
- **TypeScript**: Superset de JavaScript que adiciona tipagem estática.
- **UUID v7**: Identificadores únicos universais ordenáveis por tempo.

## Regras de Negócio

- A documentação da API deve ser feita em Português do Brasil.
- Usar o Swagger para documentação da API.
- Criar uma coleção em API_CLOTHING_STORE.postman_collection.json para importação no Postman na pasta docs.
- Para cada api dos controllers criar um decorator em src/common/decorators/docs/swagger com a documentação de como usar a api.
  - Explicar no decorator como usar a api.
  - Explicar no decorator quais são os parâmetros que a api recebe.
  - Explicar no decorator quais são os parâmetros que a api retorna.
  - Explicar no decorator quais são os erros que a api pode retornar.
  - Explicar no decorator quais são os códigos de status que a api pode retornar.
  - Explicar no decorator quais são os métodos HTTP que a api pode retornar.

## Princípios e Métodos de Aplicação

- **Clean Architecture**: Separação clara de preocupações entre camadas (Entity, Repository, UseCase, Controller).
- **SOLID**: Princípios de design orientado a objetos para código robusto.
- **DRY (Don't Repeat Yourself)**: Evitar duplicidade de lógica.
- **KISS (Keep It Simple, Stupid)**: Manter a simplicidade sempre que possível.
- **API Restful**: Uso correto de verbos HTTP e códigos de status.
- **HATEOAS**: Links hipermídia para navegabilidade da API.
- **Injeção de Dependência (DI)**: Desacoplamento de componentes através do NestJS.
- **Soft Delete**: Exclusão lógica de registros usando o campo `deletedAt`.
- **Nomenclatura Estrita**:
  - Repositórios: `*Repository`
  - Serviços: `*Service`
    - Somente para serviços externos usar `*Service`, para serviços internos usar `*UseCase`.
  - Casos de Uso: `*UseCase`
    - Sempre criar um useCase para cada operação.
  - Mappers: `*Mapper`
    - Sempre criar um mapper para cada operação para mapear o retorno do useCase para o controller.
  - Interfaces: `I*`
  - Controladores: `*Controller`
- **Tipagem Forte**: Uso extensivo de interfaces e tipos TypeScript para garantir segurança em tempo de desenvolvimento.
- **JWT**: Autenticação e autorização de usuários.
- **Best Practice Fortemente**:
  - Usar nome de variáveis e funções que sejam autoexplicativas e sigam as melhores práticas de programação.
    - Exemplo: em um for permissions as permission, nunca usar: permissions as p.
