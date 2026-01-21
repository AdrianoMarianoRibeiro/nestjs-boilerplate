# Relacionamentos CustomerLicense (Multi-Tenancy)

## Visão Geral

O sistema utiliza o padrão **Multi-Tenancy** através da entidade `CustomerLicense`, que funciona como o "tenant" (inquilino) principal do sistema. Todos os dados de negócio são isolados por `customerLicenseId`, garantindo que cada cliente tenha seus próprios dados segregados.

---

## Diagrama de Relacionamentos

```
┌─────────────────────────────────────────────────────────────────┐
│                        CustomerLicense                          │
│  (Entidade Central - Multi-Tenancy)                             │
│                                                                 │
│  - id: BigInt                                                   │
│  - uuid: String                                                 │
│  - name: String                                                 │
│  - document: String                                             │
│  - createdAt: DateTime                                          │
│  - updatedAt: DateTime                                          │
│  - deletedAt: DateTime?                                         │
└─────────────────────────────────────────────────────────────────┘
          │
          │ 1:N (Um CustomerLicense para muitos...)
          │
          ├─────────────────────────────────────────────────────┐
          │                                                     │
          ▼                                                     ▼
┌──────────────────────┐                            ┌──────────────────────┐
│   User (Usuários)    │                            │  License (Licenças)  │
│                      │                            │                      │
│  - customerLicenseId │                            │  - customerLicenseId │
│  - name              │                            │  - key               │
│  - login             │                            │  - expiresAt         │
│  - password          │                            │  - validityInDays    │
└──────────────────────┘                            └──────────────────────┘
          │
          │
          ▼
┌──────────────────────┐
│  Customer (Clientes) │
│                      │
│  - customerLicenseId │
│  - name              │
│  - cpf               │
│  - phone             │
└──────────────────────┘


          ┌─────────────────────────────────────────────┐
          │                                             │
          ▼                                             ▼
┌──────────────────────┐                    ┌──────────────────────┐
│ Category (Categorias)│                    │  Product (Produtos)  │
│                      │                    │                      │
│  - customerLicenseId │────────1:N────────▶│  - customerLicenseId │
│  - name              │                    │  - categoryId        │
│                      │                    │  - name              │
│  @@unique([name,     │                    │  - salePrice         │
│   customerLicenseId])│                    │  - costPrice         │
└──────────────────────┘                    │  - stockQuantity     │
                                            │  - internalCode      │
                                            │  - barcode           │
                                            │                      │
                                            │  @@unique([          │
                                            │   internalCode,      │
                                            │   customerLicenseId])│
                                            │  @@unique([          │
                                            │   barcode,           │
                                            │   customerLicenseId])│
                                            └──────────────────────┘
                                                      │
                                                      │ 1:N
                                                      │
                                                      ▼
                                            ┌──────────────────────┐
                                            │ StockMovement        │
                                            │ (Movimentação Estoque│
                                            │                      │
                                            │  - customerLicenseId │
                                            │  - productId         │
                                            │  - type (IN/OUT)     │
                                            │  - quantity          │
                                            │  - reason            │
                                            └──────────────────────┘


          ┌─────────────────────────────────────────────┐
          │                                             │
          ▼                                             ▼
┌──────────────────────┐                    ┌──────────────────────┐
│  CashierSession      │                    │    Sale (Vendas)     │
│  (Sessão de Caixa)   │                    │                      │
│                      │────────1:N────────▶│  - customerLicenseId │
│  - customerLicenseId │                    │  - cashierSessionId  │
│  - userId            │                    │  - userId            │
│  - openingBalance    │                    │  - customerId        │
│  - closingBalance    │                    │  - totalValue        │
│  - status            │                    │  - status            │
│  - openedAt          │                    └──────────────────────┘
│  - closedAt          │                              │
└──────────────────────┘                              │ 1:N
                                                      │
                                        ┌─────────────┴─────────────┐
                                        │                           │
                                        ▼                           ▼
                              ┌──────────────────┐      ┌──────────────────┐
                              │   SaleItem       │      │  SalePayment     │
                              │   (Item Venda)   │      │  (Pagamento)     │
                              │                  │      │                  │
                              │  - saleId        │      │  - saleId        │
                              │  - productId     │      │  - method        │
                              │  - quantity      │      │  - amount        │
                              │  - price         │      │  - installments  │
                              └──────────────────┘      └──────────────────┘
```

---

## Relacionamentos Detalhados

### 1. CustomerLicense → User (1:N)

**Descrição:** Um CustomerLicense pode ter múltiplos usuários.

**Schema Prisma:**

```prisma
model User {
  customerLicenseId BigInt?          @map("customer_license_id")
  customerLicense   CustomerLicense? @relation(fields: [customerLicenseId], references: [id])
}

model CustomerLicense {
  users User[]
}
```

**Entity TypeScript:**

```typescript
export class UserEntity {
  customerLicenseId?: bigint | null;
  customerLicense?: CustomerLicenseEntity;
}

export class CustomerLicenseEntity {
  users?: any[]; // UserEntity[]
}
```

---

### 2. CustomerLicense → License (1:N)

**Descrição:** Um CustomerLicense pode ter múltiplas licenças (renovações, upgrades).

**Schema Prisma:**

```prisma
model License {
  customerLicenseId BigInt          @map("customer_license_id")
  customerLicense   CustomerLicense @relation(fields: [customerLicenseId], references: [id])
}

model CustomerLicense {
  licenses License[]
}
```

**Entity TypeScript:**

```typescript
export class CustomerLicenseEntity {
  licenses?: any[]; // LicenseEntity[]

  get hasValidLicense(): boolean {
    // Verifica se há licença válida (não expirada e não deletada)
  }
}
```

---

### 3. CustomerLicense → Customer (1:N)

**Descrição:** Um CustomerLicense pode ter múltiplos clientes cadastrados.

**Schema Prisma:**

```prisma
model Customer {
  customerLicenseId BigInt          @map("customer_license_id")
  customerLicense   CustomerLicense @relation(fields: [customerLicenseId], references: [id])
}

model CustomerLicense {
  customers Customer[]
}
```

**Entity TypeScript:**

```typescript
export class CustomerEntity {
  customerLicenseId: bigint;
  customerLicense?: CustomerLicenseEntity;
}

export class CustomerLicenseEntity {
  customers?: any[]; // CustomerEntity[]
}
```

---

### 4. CustomerLicense → Category (1:N)

**Descrição:** Um CustomerLicense pode ter múltiplas categorias.

**Isolamento:** Nomes de categorias são únicos **por licença** através do constraint `@@unique([name, customerLicenseId])`.

**Schema Prisma:**

```prisma
model Category {
  customerLicenseId BigInt          @map("customer_license_id")
  customerLicense   CustomerLicense @relation(fields: [customerLicenseId], references: [id])

  @@unique([name, customerLicenseId])
}

model CustomerLicense {
  categories Category[]
}
```

**Entity TypeScript:**

```typescript
export class CategoryEntity {
  customerLicenseId: bigint;
  customerLicense?: CustomerLicenseEntity;
}

export class CustomerLicenseEntity {
  categories?: any[]; // CategoryEntity[]
}
```

---

### 5. CustomerLicense → Product (1:N)

**Descrição:** Um CustomerLicense pode ter múltiplos produtos.

**Isolamento:**

- Códigos internos são únicos **por licença**: `@@unique([internalCode, customerLicenseId])`
- Códigos de barras são únicos **por licença**: `@@unique([barcode, customerLicenseId])`

**Schema Prisma:**

```prisma
model Product {
  customerLicenseId BigInt          @map("customer_license_id")
  customerLicense   CustomerLicense @relation(fields: [customerLicenseId], references: [id])

  @@unique([internalCode, customerLicenseId])
  @@unique([barcode, customerLicenseId])
}

model CustomerLicense {
  products Product[]
}
```

**Entity TypeScript:**

```typescript
export class ProductEntity {
  customerLicenseId: bigint;
  customerLicense?: CustomerLicenseEntity;
}

export class CustomerLicenseEntity {
  products?: any[]; // ProductEntity[]
}
```

---

### 6. CustomerLicense → StockMovement (1:N)

**Descrição:** Um CustomerLicense pode ter múltiplas movimentações de estoque.

**Schema Prisma:**

```prisma
model StockMovement {
  customerLicenseId BigInt          @map("customer_license_id")
  customerLicense   CustomerLicense @relation(fields: [customerLicenseId], references: [id])
}

model CustomerLicense {
  stockMovements StockMovement[]
}
```

**Entity TypeScript:**

```typescript
export class StockMovementEntity {
  customerLicenseId: bigint;
  customerLicense?: CustomerLicenseEntity;
}

export class CustomerLicenseEntity {
  stockMovements?: any[]; // StockMovementEntity[]
}
```

---

### 7. CustomerLicense → CashierSession (1:N)

**Descrição:** Um CustomerLicense pode ter múltiplas sessões de caixa.

**Schema Prisma:**

```prisma
model CashierSession {
  customerLicenseId BigInt          @map("customer_license_id")
  customerLicense   CustomerLicense @relation(fields: [customerLicenseId], references: [id])
}

model CustomerLicense {
  cashierSessions CashierSession[]
}
```

**Entity TypeScript:**

```typescript
export class CashierSessionEntity {
  customerLicenseId: bigint;
  customerLicense?: CustomerLicenseEntity;
}

export class CustomerLicenseEntity {
  cashierSessions?: any[]; // CashierSessionEntity[]
}
```

---

### 8. CustomerLicense → Sale (1:N)

**Descrição:** Um CustomerLicense pode ter múltiplas vendas.

**Schema Prisma:**

```prisma
model Sale {
  customerLicenseId BigInt          @map("customer_license_id")
  customerLicense   CustomerLicense @relation(fields: [customerLicenseId], references: [id])
}

model CustomerLicense {
  sales Sale[]
}
```

**Entity TypeScript:**

```typescript
export class SaleEntity {
  customerLicenseId: bigint;
  customerLicense?: CustomerLicenseEntity;
}

export class CustomerLicenseEntity {
  sales?: any[]; // SaleEntity[]
}
```

---

## Entidades SEM customerLicenseId

As seguintes entidades **NÃO** possuem `customerLicenseId` porque são:

- **Metadados compartilhados** (Role, Permission)
- **Tabelas pivot** (UserRole, RolePermission)
- **Dependentes de outras entidades** (SaleItem, SalePayment, FileProduct)

### Entidades Compartilhadas:

1. **Role** - Perfis de usuário são globais (ADMIN, OPERATOR, etc.)
2. **Permission** - Permissões são globais (USERS_VIEW, PRODUCTS_MANAGE, etc.)

### Tabelas Pivot:

3. **UserRole** - Relaciona User ↔ Role
4. **RolePermission** - Relaciona Role ↔ Permission

### Entidades Dependentes:

5. **SaleItem** - Depende de Sale (já isolada por customerLicenseId)
6. **SalePayment** - Depende de Sale (já isolada por customerLicenseId)
7. **FileProduct** - Depende de Product (já isolado por customerLicenseId)
8. **License** - Já possui customerLicenseId próprio (entidade pai)

---

## Isolamento de Dados (Multi-Tenancy)

### Princípios de Isolamento:

1. **Filtro Automático:** Todos os métodos de repository devem filtrar por `customerLicenseId`
2. **Validação de Acesso:** Todos os UseCases devem validar se o usuário possui `customerLicenseId`
3. **Constraints Únicos:** Campos únicos são compostos com `customerLicenseId`
4. **Relacionamentos Cruzados:** Não é possível relacionar entidades de diferentes CustomerLicense

### Exemplo de Isolamento em Repository:

```typescript
// ❌ ERRADO - Sem filtro por customerLicenseId
async findAll(): Promise<CategoryEntity[]> {
  const categories = await this.prisma.category.findMany({
    where: { deletedAt: null },
  });
  return categories.map((c) => new CategoryEntity(c));
}

// ✅ CORRETO - Com filtro por customerLicenseId
async findAll(customerLicenseId: bigint): Promise<CategoryEntity[]> {
  const categories = await this.prisma.category.findMany({
    where: {
      customerLicenseId,  // ← Isolamento
      deletedAt: null
    },
  });
  return categories.map((c) => new CategoryEntity(c));
}
```

### Exemplo de Isolamento em UseCase:

```typescript
async execute(dto: CreateCategoryDto, currentUser: UserEntity): Promise<CategoryEntity> {
  // 1. Extrair customerLicenseId do usuário
  const customerLicenseId = currentUser.customerLicenseId;

  // 2. Validar se usuário possui licença
  if (!customerLicenseId) {
    throw new CustomException({
      message: 'Atenção!',
      statusCode: HttpStatus.FORBIDDEN,
      data: 'Usuário não está associado a nenhuma licença de cliente',
    });
  }

  // 3. Verificar duplicidade dentro da mesma licença
  const existing = await this.categoryRepository.findByName(dto.name, customerLicenseId);
  if (existing) {
    throw new CustomException({
      message: 'Atenção!',
      statusCode: HttpStatus.CONFLICT,
      data: 'Categoria com este nome já existe',
    });
  }

  // 4. Criar com customerLicenseId
  return this.categoryRepository.create({
    ...dto,
    customerLicenseId,  // ← Associação com a licença
  });
}
```

---

## Constraints Únicos Compostos

Para garantir isolamento, alguns campos únicos foram modificados para serem únicos **por licença**:

### Category

```prisma
@@unique([name, customerLicenseId])
```

**Benefício:** Duas licenças diferentes podem ter categorias com o mesmo nome.

### Product

```prisma
@@unique([internalCode, customerLicenseId])
@@unique([barcode, customerLicenseId])
```

**Benefício:** Códigos internos e códigos de barras podem se repetir entre diferentes licenças.

---

## Queries com Relacionamentos

### Exemplo 1: Buscar Category com CustomerLicense

```typescript
// Repository
async findByUuid(uuid: string, customerLicenseId: bigint): Promise<CategoryEntity | null> {
  const category = await this.prisma.category.findFirst({
    where: {
      uuid,
      customerLicenseId,
      deletedAt: null
    },
    include: {
      customerLicense: true,  // ← Incluir relação
      products: {
        where: { deletedAt: null },
        take: 10,
      },
    },
  });
  return category ? new CategoryEntity(category) : null;
}
```

### Exemplo 2: Buscar CustomerLicense com todas as relações

```typescript
// Repository
async findByUuid(uuid: string): Promise<CustomerLicenseEntity | null> {
  const license = await this.prisma.customerLicense.findFirst({
    where: { uuid, deletedAt: null },
    include: {
      users: { where: { deletedAt: null } },
      licenses: { where: { deletedAt: null } },
      customers: { where: { deletedAt: null } },
      categories: { where: { deletedAt: null } },
      products: { where: { deletedAt: null } },
      stockMovements: { where: { deletedAt: null } },
      cashierSessions: { where: { deletedAt: null } },
      sales: { where: { deletedAt: null } },
    },
  });
  return license ? new CustomerLicenseEntity(license) : null;
}
```

---

## Benefícios do Multi-Tenancy com CustomerLicense

### 1. **Isolamento de Dados**

Cada cliente tem seus próprios dados completamente isolados.

### 2. **Escalabilidade**

Fácil adicionar novos clientes sem alterar estrutura do banco.

### 3. **Segurança**

Impossível acessar dados de outros clientes acidentalmente.

### 4. **Manutenção**

Um único banco de dados para todos os clientes facilita backups e manutenção.

### 5. **Custos**

Infraestrutura compartilhada reduz custos operacionais.

### 6. **Flexibilidade**

Cada cliente pode ter configurações e dados independentes.

---

## Checklist de Implementação Multi-Tenancy

Ao criar uma nova entidade que deve ser isolada por CustomerLicense:

- [ ] Adicionar campo `customerLicenseId BigInt` no schema Prisma
- [ ] Adicionar relação `customerLicense CustomerLicense @relation(...)`
- [ ] Adicionar relação inversa em `CustomerLicense`
- [ ] Adicionar `customerLicenseId: bigint` na Entity TypeScript
- [ ] Adicionar `customerLicense?: CustomerLicenseEntity` na Entity TypeScript
- [ ] Atualizar constructor da Entity para mapear `customerLicense`
- [ ] Atualizar todos os métodos do Repository para receber `customerLicenseId`
- [ ] Atualizar todos os UseCases para extrair e validar `customerLicenseId`
- [ ] Atualizar todos os Controllers para passar `@AuthUser()`
- [ ] Adicionar constraints únicos compostos se necessário
- [ ] Criar migration do Prisma
- [ ] Testar isolamento de dados

---

**Última Atualização:** 2026-01-20  
**Autor:** OpenCode AI Agent  
**Status:** ✅ Documentação Completa
