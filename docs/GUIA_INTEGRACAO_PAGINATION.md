# Guia de Integração - IPagination

## Como integrar a paginação nos módulos existentes

Este guia mostra passo a passo como adicionar paginação em qualquer módulo da aplicação.

---

## 1️⃣ Criar DTO de Query (Opcional mas Recomendado)

```typescript
// src/common/dto/pagination-query.dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsPositive, Min, Max } from 'class-validator';

export class PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Número da página',
    minimum: 1,
    default: 1,
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsPositive({ message: 'A página deve ser um número positivo' })
  @Min(1, { message: 'A página mínima é 1' })
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Quantidade de itens por página',
    minimum: 1,
    maximum: 100,
    default: 10,
    example: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsPositive({ message: 'O limite deve ser um número positivo' })
  @Min(1, { message: 'O limite mínimo é 1' })
  @Max(100, { message: 'O limite máximo é 100' })
  limit?: number = 10;
}
```

---

## 2️⃣ Atualizar o Repository

```typescript
// src/modules/users/repositories/user.repository.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  // Método existente
  async findAll(): Promise<UserEntity[]> {
    return this.prisma.user.findMany({
      where: { deletedAt: null },
    });
  }

  // NOVO: Método com paginação
  async findAllPaginated(page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where: { deletedAt: null },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({
        where: { deletedAt: null },
      }),
    ]);

    return { users, total };
  }
}
```

---

## 3️⃣ Atualizar o UseCase

```typescript
// src/modules/users/use-cases/find-all-users.use-case.ts
import { Injectable } from '@nestjs/common';
import { UserRepository } from '../repositories/user.repository';

@Injectable()
export class FindAllUsersUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  // Método existente
  async execute() {
    return this.userRepository.findAll();
  }

  // NOVO: Método com paginação
  async executePaginated(page: number, limit: number) {
    return this.userRepository.findAllPaginated(page, limit);
  }
}
```

---

## 4️⃣ Atualizar o Controller

```typescript
// src/modules/users/user.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { Roles } from '@/common/decorators/roles.decorator';
import { Public } from '@/common/decorators/public.decorator';
import { PaginationMapper } from '@/common/mappers';
import { IPagination } from '@/common/interfaces';
import { PaginationQueryDto } from '@/common/dto/pagination-query.dto';
import {
  ApiCreateUser,
  ApiDeleteUser,
  ApiFindAllUsers,
  ApiFindUserByUuid,
  ApiUpdateUser,
} from '@/common/decorators/docs/swagger/users.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserMapper } from './mappers/user.mapper';
import { CreateUserUseCase } from './use-cases/create-user.use-case';
import { DeleteUserUseCase } from './use-cases/delete-user.use-case';
import { FindAllUsersUseCase } from './use-cases/find-all-users.use-case';
import { FindUserByUuidUseCase } from './use-cases/find-user-by-id.use-case';
import { UpdateUserUseCase } from './use-cases/update-user.use-case';

@Roles('ADMIN')
@Controller('users')
export class UserController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly findAllUsersUseCase: FindAllUsersUseCase,
    private readonly findUserByUuidUseCase: FindUserByUuidUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) {}

  @ApiCreateUser()
  @Public()
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createUserDto: CreateUserDto) {
    const user = await this.createUserUseCase.execute(createUserDto);
    return UserMapper.toResponse(user);
  }

  @ApiFindAllUsers()
  @Get()
  async findAll(
    @Query() paginationQuery: PaginationQueryDto,
  ): Promise<IPagination<any>> {
    const { page, limit } = paginationQuery;

    // 1. Executar UseCase
    const { users, total } = await this.findAllUsersUseCase.executePaginated(
      page,
      limit,
    );

    // 2. Mapear dados
    const mappedUsers = users.map((user) => UserMapper.toResponse(user));

    // 3. Calcular metadados
    const meta = PaginationMapper.calculateMeta(total, page, limit);

    // 4. Gerar links HATEOAS
    const links = PaginationMapper.generatePaginationLinks(
      '/users',
      page,
      limit,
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

    // 5. Retornar resposta paginada
    return PaginationMapper.toPagination(
      mappedUsers,
      meta,
      links,
      200,
      'Usuários listados com sucesso',
    );
  }

  @ApiFindUserByUuid()
  @Get(':uuid')
  async findOne(@Param('uuid') uuid: string) {
    const user = await this.findUserByUuidUseCase.execute(uuid);
    return UserMapper.toResponse(user);
  }

  @ApiUpdateUser()
  @Put(':uuid')
  async update(
    @Param('uuid') uuid: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    const user = await this.updateUserUseCase.execute(uuid, updateUserDto);
    return UserMapper.toResponse(user);
  }

  @ApiDeleteUser()
  @Delete(':uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('uuid') uuid: string) {
    return this.deleteUserUseCase.execute(uuid);
  }
}
```

---

## 5️⃣ Atualizar Decorator Swagger (Opcional)

```typescript
// src/common/decorators/docs/swagger/users.decorator.ts
import { applyDecorators } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';

export function ApiFindAllUsers() {
  return applyDecorators(
    ApiTags('Usuários'),
    ApiOperation({
      summary: 'Listar todos os usuários',
      description: `
        Lista todos os usuários cadastrados no sistema com paginação.
        
        **Parâmetros de Query:**
        - page: Número da página (mínimo: 1, padrão: 1)
        - limit: Quantidade de itens por página (mínimo: 1, máximo: 100, padrão: 10)
        
        **Retorno:**
        - statusCode: Código de status HTTP (200)
        - message: Mensagem descritiva
        - data.items: Array de usuários
        - data.meta: Metadados de paginação (total, page, limit, totalPages, hasNextPage, hasPreviousPage)
        - data._links: Links HATEOAS para navegação
      `,
    }),
    ApiQuery({
      name: 'page',
      required: false,
      type: Number,
      description: 'Número da página',
      example: 1,
    }),
    ApiQuery({
      name: 'limit',
      required: false,
      type: Number,
      description: 'Quantidade de itens por página',
      example: 10,
    }),
    ApiResponse({
      status: 200,
      description: 'Usuários listados com sucesso',
      schema: {
        example: {
          statusCode: 200,
          message: 'Usuários listados com sucesso',
          data: {
            items: [
              {
                id: '01JQXXX...',
                name: 'João Silva',
                email: 'joao@example.com',
                role: 'ADMIN',
                createdAt: '2024-01-01T00:00:00.000Z',
              },
            ],
            meta: {
              total: 100,
              page: 1,
              limit: 10,
              totalPages: 10,
              hasNextPage: true,
              hasPreviousPage: false,
            },
            _links: {
              self: {
                type: 'GET',
                href: 'http://localhost:3335/api/v1/users?page=1&limit=10',
                description: 'Página atual',
              },
              next: {
                type: 'GET',
                href: 'http://localhost:3335/api/v1/users?page=2&limit=10',
                description: 'Próxima página',
              },
              first: {
                type: 'GET',
                href: 'http://localhost:3335/api/v1/users?page=1&limit=10',
                description: 'Primeira página',
              },
              create: {
                type: 'POST',
                href: 'http://localhost:3335/api/v1/users',
                description: 'Criar novo usuário',
              },
            },
          },
        },
      },
    }),
    ApiResponse({
      status: 400,
      description: 'Parâmetros de paginação inválidos',
    }),
    ApiResponse({
      status: 401,
      description: 'Não autorizado',
    }),
  );
}
```

---

## 6️⃣ Testando a API

### Requisição

```bash
GET http://localhost:3335/api/v1/users?page=1&limit=10
```

### Resposta

```json
{
  "statusCode": 200,
  "message": "Usuários listados com sucesso",
  "data": {
    "items": [
      {
        "id": "01JQXXX...",
        "name": "João Silva",
        "email": "joao@example.com",
        "role": "ADMIN",
        "createdAt": "2024-01-01T00:00:00.000Z"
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

---

## 📋 Checklist de Integração

Ao adicionar paginação em um novo módulo:

- [ ] Criar método `findAllPaginated` no Repository
- [ ] Criar método `executePaginated` no UseCase
- [ ] Importar `IPagination` e `PaginationMapper` no Controller
- [ ] Adicionar `@Query() paginationQuery: PaginationQueryDto` no método
- [ ] Chamar UseCase com `page` e `limit`
- [ ] Mapear dados usando Mapper específico do módulo
- [ ] Calcular metadados com `PaginationMapper.calculateMeta()`
- [ ] Gerar links com `PaginationMapper.generatePaginationLinks()`
- [ ] Retornar com `PaginationMapper.toPagination()`
- [ ] Atualizar decorator Swagger (opcional)
- [ ] Testar no Swagger UI ou Postman

---

## 🎯 Benefícios

1. **Consistência**: Todas as APIs paginadas seguem o mesmo padrão
2. **Reutilização**: Código não duplicado
3. **Manutenibilidade**: Mudanças centralizadas
4. **Type Safety**: TypeScript garante tipos corretos
5. **HATEOAS**: Cliente sabe como navegar
6. **Performance**: Queries otimizadas com Prisma
7. **Validação**: DTOs validam parâmetros automaticamente

---

## ⚠️ Boas Práticas

1. **Sempre validar** page e limit com DTOs
2. **Limitar** o máximo de items por página (ex: 100)
3. **Usar orderBy** para resultados consistentes
4. **Incluir soft delete** nas queries (`deletedAt: null`)
5. **Mapear dados** antes de retornar
6. **Adicionar links** relevantes ao contexto
7. **Documentar** no Swagger

---

## 🚀 Próximos Módulos para Implementar

- [ ] Products
- [ ] Categories
- [ ] Customers
- [ ] Sales
- [ ] Stock
- [ ] Cashier

Siga este guia para cada módulo e mantenha a consistência em toda a aplicação!
