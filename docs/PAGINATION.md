# Pagination - IPagination Interface

## Visão Geral

A interface `IPagination` define o padrão para respostas paginadas na API, seguindo os princípios de Clean Architecture e SOLID. Ela garante consistência em todas as respostas paginadas da aplicação.

## Estrutura

```typescript
interface IPagination<T> {
  statusCode: number;
  message: string;
  data: {
    items: T[];
    meta: IPaginationMeta;
    _links: Record<string, any>;
  };
}

interface IPaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}
```

## Exemplo de Resposta

```json
{
  "statusCode": 200,
  "message": "Usuários listados com sucesso",
  "data": {
    "items": [
      {
        "id": "01JQXXX...",
        "name": "João Silva",
        "email": "joao@example.com"
      }
    ],
    "meta": {
      "total": 100,
      "page": 1,
      "limit": 10,
      "totalPages": 10,
      "hasNextPage": true,
      "hasPreviousPage": false
    },
    "_links": {
      "self": {
        "type": "GET",
        "href": "http://localhost:3335/api/v1/users?page=1&limit=10",
        "description": "Página atual"
      },
      "next": {
        "type": "GET",
        "href": "http://localhost:3335/api/v1/users?page=2&limit=10",
        "description": "Próxima página"
      },
      "first": {
        "type": "GET",
        "href": "http://localhost:3335/api/v1/users?page=1&limit=10",
        "description": "Primeira página"
      },
      "create": {
        "type": "POST",
        "href": "http://localhost:3335/api/v1/users",
        "description": "Criar novo usuário"
      }
    }
  }
}
```

## Como Usar

### 1. No UseCase

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';

@Injectable()
export class FindAllUsersUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where: { deletedAt: null },
        skip,
        take: limit,
      }),
      this.prisma.user.count({
        where: { deletedAt: null },
      }),
    ]);

    return {
      users,
      total,
      page,
      limit,
    };
  }
}
```

### 2. No Controller

```typescript
import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ResponseMessage } from '@/common/decorators/response-message.decorator';
import { PaginationMapper } from '@/common/mappers';
import { IPagination } from '@/common/interfaces';
import { FindAllUsersUseCase } from './use-cases/find-all-users.use-case';
import { UserMapper } from './mappers/user.mapper';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly findAllUsersUseCase: FindAllUsersUseCase) {}

  @Get()
  @ResponseMessage('Usuários listados com sucesso')
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ): Promise<IPagination<any>> {
    const { users, total } = await this.findAllUsersUseCase.execute(
      Number(page),
      Number(limit),
    );

    // Mapear os dados usando o mapper específico
    const mappedUsers = users.map((user) => UserMapper.toResponse(user));

    // Calcular metadados de paginação
    const meta = PaginationMapper.calculateMeta(
      total,
      Number(page),
      Number(limit),
    );

    // Gerar links HATEOAS
    const links = PaginationMapper.generatePaginationLinks(
      '/users',
      Number(page),
      Number(limit),
      meta.hasNextPage,
      meta.hasPreviousPage,
      [
        {
          rel: 'create',
          href: '/users',
          method: 'POST',
          description: 'Criar novo usuário',
        },
      ],
    );

    // Retornar resposta paginada
    return PaginationMapper.toPagination(
      mappedUsers,
      meta,
      links,
      200,
      'Usuários listados com sucesso',
    );
  }
}
```

### 3. Versão Simplificada no Controller

```typescript
@Get()
@ResponseMessage('Usuários listados com sucesso')
async findAll(
  @Query('page') page: number = 1,
  @Query('limit') limit: number = 10,
): Promise<IPagination<any>> {
  const { users, total } = await this.findAllUsersUseCase.execute(
    Number(page),
    Number(limit),
  );

  const mappedUsers = users.map(user => UserMapper.toResponse(user));
  const meta = PaginationMapper.calculateMeta(total, Number(page), Number(limit));
  const links = PaginationMapper.generatePaginationLinks(
    '/users',
    Number(page),
    Number(limit),
    meta.hasNextPage,
    meta.hasPreviousPage,
  );

  return PaginationMapper.toPagination(
    mappedUsers,
    meta,
    links,
    200,
    'Usuários listados com sucesso',
  );
}
```

## Vantagens

1. **Consistência**: Todas as respostas paginadas seguem o mesmo padrão
2. **Type Safety**: TypeScript garante que os dados estão no formato correto
3. **HATEOAS**: Links de navegação facilitam o consumo da API
4. **Reutilizável**: Pode ser usado em qualquer módulo da aplicação
5. **Manutenível**: Mudanças no padrão são feitas em um único lugar
6. **Clean Architecture**: Separação clara de responsabilidades

## Princípios Aplicados

- **SOLID**: Single Responsibility, cada classe tem uma única responsabilidade
- **DRY**: Código de paginação não é duplicado
- **Clean Architecture**: Separação entre entidades, casos de uso e apresentação
- **Type Safety**: Uso extensivo de TypeScript para garantir segurança
