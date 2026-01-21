# Refatoração: Rastreamento por CustomerLicense

## Status: EM ANDAMENTO

### Objetivo

Adicionar rastreamento de `customerLicenseId` em todas as entidades de negócio para garantir isolamento de dados por licença de cliente (multi-tenancy).

---

## ✅ 1. SCHEMA PRISMA - COMPLETADO

### Entidades Atualizadas:

#### 1.1. Category (prisma/schema.prisma:90-103)

```prisma
model Category {
  id                BigInt           @id @default(autoincrement())
  uuid              String           @unique @default(dbgenerated("uuidv7()")) @db.Uuid
  name              String           @db.VarChar(256)
  customerLicenseId BigInt           @map("customer_license_id") // ✅ ADICIONADO
  createdAt         DateTime         @default(now()) @map("created_at")
  updatedAt         DateTime         @updatedAt @map("updated_at")
  deletedAt         DateTime?        @map("deleted_at")
  products          Product[]
  customerLicense   CustomerLicense  @relation(fields: [customerLicenseId], references: [id]) // ✅ ADICIONADO

  @@unique([name, customerLicenseId]) // ✅ ADICIONADO - Nome único por licença
  @@map("categories")
}
```

#### 1.2. Product (prisma/schema.prisma:105-128)

```prisma
model Product {
  id                BigInt           @id @default(autoincrement())
  uuid              String           @unique @default(dbgenerated("uuidv7()")) @db.Uuid
  name              String           @db.VarChar(256)
  salePrice         Float            @map("sale_price")
  costPrice         Float            @map("cost_price")
  status            String           @default("ACTIVE") @map("status") @db.VarChar(256)
  categoryId        BigInt           @map("category_id")
  customerLicenseId BigInt           @map("customer_license_id") // ✅ ADICIONADO
  stockQuantity     Int              @default(0) @map("stock_quantity")
  internalCode      String?          @map("internal_code") @db.VarChar(256)
  barcode           String?          @db.VarChar(256)
  createdAt         DateTime         @default(now()) @map("created_at")
  updatedAt         DateTime         @updatedAt @map("updated_at")
  deletedAt         DateTime?        @map("deleted_at")
  files             FileProduct[]
  category          Category         @relation(fields: [categoryId], references: [id])
  customerLicense   CustomerLicense  @relation(fields: [customerLicenseId], references: [id]) // ✅ ADICIONADO
  saleItems         SaleItem[]
  movements         StockMovement[]

  @@unique([internalCode, customerLicenseId]) // ✅ ADICIONADO - Código interno único por licença
  @@unique([barcode, customerLicenseId])      // ✅ ADICIONADO - Código de barras único por licença
  @@map("products")
}
```

#### 1.3. StockMovement (prisma/schema.prisma:130-145)

```prisma
model StockMovement {
  id                BigInt           @id @default(autoincrement())
  uuid              String           @unique @default(dbgenerated("uuidv7()")) @db.Uuid
  productId         BigInt           @map("product_id")
  customerLicenseId BigInt           @map("customer_license_id") // ✅ ADICIONADO
  type              String           @db.VarChar(256)
  quantity          Int
  reason            String?          @db.VarChar(256)
  createdAt         DateTime         @default(now()) @map("created_at")
  updatedAt         DateTime         @updatedAt @map("updated_at")
  deletedAt         DateTime?        @map("deleted_at")
  product           Product          @relation(fields: [productId], references: [id])
  customerLicense   CustomerLicense  @relation(fields: [customerLicenseId], references: [id]) // ✅ ADICIONADO

  @@map("stock_movements")
}
```

#### 1.4. CashierSession (prisma/schema.prisma:147-164)

```prisma
model CashierSession {
  id                BigInt           @id @default(autoincrement())
  uuid              String           @unique @default(dbgenerated("uuidv7()")) @db.Uuid
  userId            BigInt           @map("user_id")
  customerLicenseId BigInt           @map("customer_license_id") // ✅ ADICIONADO
  openingBalance    Float            @map("opening_balance")
  closingBalance    Float?           @map("closing_balance")
  status            String           @map("status") @db.VarChar(256)
  openedAt          DateTime         @default(now()) @map("opened_at")
  closedAt          DateTime?        @map("closed_at")
  createdAt         DateTime         @default(now()) @map("created_at")
  updatedAt         DateTime         @updatedAt @map("updated_at")
  deletedAt         DateTime?        @map("deleted_at")
  user              User             @relation(fields: [userId], references: [id])
  customerLicense   CustomerLicense  @relation(fields: [customerLicenseId], references: [id]) // ✅ ADICIONADO
  sales             Sale[]

  @@map("cashier_sessions")
}
```

#### 1.5. Sale (prisma/schema.prisma:166-185)

```prisma
model Sale {
  id                BigInt           @id @default(autoincrement())
  uuid              String           @unique @default(dbgenerated("uuidv7()")) @db.Uuid
  customerId        BigInt?          @map("customer_id")
  userId            BigInt           @map("user_id")
  cashierSessionId  BigInt           @map("cashier_session_id")
  customerLicenseId BigInt           @map("customer_license_id") // ✅ ADICIONADO
  totalValue        Float            @map("total_value")
  status            String           @default("OPEN") @db.VarChar(256)
  createdAt         DateTime         @default(now()) @map("created_at")
  updatedAt         DateTime         @updatedAt @map("updated_at")
  deletedAt         DateTime?        @map("deleted_at")
  items             SaleItem[]
  payments          SalePayment[]
  cashierSession    CashierSession   @relation(fields: [cashierSessionId], references: [id])
  customer          Customer?        @relation(fields: [customerId], references: [id])
  user              User             @relation(fields: [userId], references: [id])
  customerLicense   CustomerLicense  @relation(fields: [customerLicenseId], references: [id]) // ✅ ADICIONADO

  @@map("sales")
}
```

#### 1.6. CustomerLicense (prisma/schema.prisma:254-270)

```prisma
model CustomerLicense {
  id              BigInt            @id @default(autoincrement())
  uuid            String            @unique @default(dbgenerated("uuidv7()")) @db.Uuid
  name            String            @db.VarChar(256)
  document        String            @unique @db.VarChar(256)
  createdAt       DateTime          @default(now()) @map("created_at")
  updatedAt       DateTime          @updatedAt @map("updated_at")
  deletedAt       DateTime?         @map("deleted_at")
  users           User[]
  licenses        License[]
  customers       Customer[]
  categories      Category[]        // ✅ ADICIONADO
  products        Product[]         // ✅ ADICIONADO
  stockMovements  StockMovement[]   // ✅ ADICIONADO
  cashierSessions CashierSession[]  // ✅ ADICIONADO
  sales           Sale[]            // ✅ ADICIONADO

  @@map("customers_licenses")
}
```

---

## ✅ 2. ENTIDADES TYPESCRIPT - COMPLETADO

### Arquivos Atualizados:

1. ✅ `src/modules/categories/entities/category.entity.ts`
   - Adicionado: `customerLicenseId: bigint`
   - Adicionado: `customerLicense?: CustomerLicenseEntity`
   - Atualizado constructor para mapear `customerLicense`

2. ✅ `src/modules/products/entities/product.entity.ts`
   - Adicionado: `customerLicenseId: bigint`
   - Adicionado: `customerLicense?: CustomerLicenseEntity`
   - Atualizado constructor para mapear `customerLicense`

3. ✅ `src/modules/stock/entities/stock-movement.entity.ts`
   - Adicionado: `customerLicenseId: bigint`
   - Adicionado: `customerLicense?: CustomerLicenseEntity`
   - Atualizado constructor para mapear `customerLicense`

4. ✅ `src/modules/cashier/entities/cashier-session.entity.ts`
   - Adicionado: `customerLicenseId: bigint`
   - Adicionado: `customerLicense?: CustomerLicenseEntity`
   - Atualizado constructor para mapear `customerLicense`

5. ✅ `src/modules/sales/entities/sale.entity.ts`
   - Adicionado: `customerLicenseId: bigint`
   - Adicionado: `customerLicense?: CustomerLicenseEntity`
   - Atualizado constructor para mapear `customerLicense`

---

## ⚠️ 3. REPOSITORIES - EM ANDAMENTO

### 3.1. ✅ CategoryRepository - COMPLETADO

**Arquivo:** `src/modules/categories/repositories/category.repository.ts`

**Mudanças:**

```typescript
// Interface para CreateData
interface CreateCategoryData extends CreateCategoryDto {
  customerLicenseId: bigint;
}

// Métodos atualizados:
- create(data: CreateCategoryData): Promise<CategoryEntity>
- findAll(customerLicenseId: bigint): Promise<CategoryEntity[]>
- findById(id: bigint, customerLicenseId: bigint): Promise<CategoryEntity | null>
- findByUuid(uuid: string, customerLicenseId: bigint): Promise<CategoryEntity | null>
- findByName(name: string, customerLicenseId: bigint): Promise<CategoryEntity | null>
- update(uuid: string, customerLicenseId: bigint, data: UpdateCategoryDto): Promise<CategoryEntity>
- delete(uuid: string, customerLicenseId: bigint): Promise<void>
```

### 3.2. ❌ ProductRepository - PENDENTE

**Arquivo:** `src/modules/products/repositories/product.repository.ts`

**Mudanças Necessárias:**

```typescript
// Interface para CreateData
interface CreateProductData extends CreateProductDto {
  customerLicenseId: bigint;
}

// Métodos a atualizar:
- create(data: CreateProductData): Promise<ProductEntity>
- findAll(customerLicenseId: bigint): Promise<ProductEntity[]>
- findById(id: bigint, customerLicenseId: bigint): Promise<ProductEntity | null>
- findByUuid(uuid: string, customerLicenseId: bigint): Promise<ProductEntity | null>
- findByCode(code: string, customerLicenseId: bigint): Promise<ProductEntity | null>
- update(uuid: string, customerLicenseId: bigint, data: UpdateProductDto): Promise<ProductEntity>
- delete(uuid: string, customerLicenseId: bigint): Promise<void>
- updateStock(uuid: string, customerLicenseId: bigint, quantity: number): Promise<void>
```

### 3.3. ❌ StockRepository - PENDENTE

**Arquivo:** `src/modules/stock/repositories/stock.repository.ts`

**Mudanças Necessárias:**

```typescript
// Interface para CreateData
interface CreateStockMovementData extends CreateStockMovementDto {
  customerLicenseId: bigint;
}

// Métodos a atualizar:
- create(data: CreateStockMovementData): Promise<StockMovementEntity>
- findAll(customerLicenseId: bigint): Promise<StockMovementEntity[]>
- findByUuid(uuid: string, customerLicenseId: bigint): Promise<StockMovementEntity | null>
- findByProductUuid(productUuid: string, customerLicenseId: bigint): Promise<StockMovementEntity[]>
```

### 3.4. ❌ CashierRepository - PENDENTE

**Arquivo:** `src/modules/cashier/repositories/cashier.repository.ts`

**Mudanças Necessárias:**

```typescript
// Interface para CreateData
interface CreateCashierSessionData {
  userId: bigint;
  customerLicenseId: bigint;
  openingBalance: number;
}

// Métodos a atualizar:
- create(data: CreateCashierSessionData): Promise<CashierSessionEntity>
- findOpenSession(userId: bigint, customerLicenseId: bigint): Promise<CashierSessionEntity | null>
- findByUuid(uuid: string, customerLicenseId: bigint): Promise<CashierSessionEntity | null>
- closeSession(uuid: string, customerLicenseId: bigint, closingBalance: number): Promise<CashierSessionEntity>
```

### 3.5. ❌ SaleRepository - PENDENTE

**Arquivo:** `src/modules/sales/repositories/sale.repository.ts`

**Mudanças Necessárias:**

```typescript
// Interface para CreateData
interface CreateSaleData extends CreateSaleDto {
  customerLicenseId: bigint;
  userId: bigint;
  cashierSessionId: bigint;
}

// Métodos a atualizar:
- create(data: CreateSaleData): Promise<SaleEntity>
- findAll(customerLicenseId: bigint): Promise<SaleEntity[]>
- findByUuid(uuid: string, customerLicenseId: bigint): Promise<SaleEntity | null>
- findByCashierSession(sessionUuid: string, customerLicenseId: bigint): Promise<SaleEntity[]>
```

---

## ⚠️ 4. USE CASES - PENDENTE

### 4.1. ❌ Category UseCases

**Arquivos:**

- `src/modules/categories/use-cases/create-category.use-case.ts`
- `src/modules/categories/use-cases/find-all-categories.use-case.ts`
- `src/modules/categories/use-cases/find-category-by-uuid.use-case.ts`
- `src/modules/categories/use-cases/update-category.use-case.ts`
- `src/modules/categories/use-cases/delete-category.use-case.ts`

**Padrão a seguir:**

```typescript
async execute(dto: CreateCategoryDto, currentUser: UserEntity): Promise<CategoryEntity> {
  const customerLicenseId = currentUser.customerLicenseId;

  if (!customerLicenseId) {
    throw new CustomException({
      message: 'Atenção!',
      statusCode: HttpStatus.FORBIDDEN,
      data: 'Usuário não está associado a nenhuma licença de cliente',
    });
  }

  const existing = await this.categoryRepository.findByName(dto.name, customerLicenseId);
  if (existing) {
    throw new CustomException({
      message: 'Atenção!',
      statusCode: HttpStatus.CONFLICT,
      data: 'Categoria com este nome já existe',
    });
  }

  return this.categoryRepository.create({
    ...dto,
    customerLicenseId,
  });
}
```

### 4.2. ❌ Product UseCases

**Arquivos:**

- `src/modules/products/use-cases/create-product.use-case.ts`
- `src/modules/products/use-cases/find-all-products.use-case.ts`
- `src/modules/products/use-cases/find-product-by-uuid.use-case.ts`
- `src/modules/products/use-cases/update-product.use-case.ts`
- `src/modules/products/use-cases/delete-product.use-case.ts`

### 4.3. ❌ Stock UseCases

**Arquivos:**

- `src/modules/stock/use-cases/create-stock-movement.use-case.ts`
- `src/modules/stock/use-cases/find-all-stock-movements.use-case.ts`
- `src/modules/stock/use-cases/find-stock-movement-by-uuid.use-case.ts`
- `src/modules/stock/use-cases/find-movements-by-product.use-case.ts`

### 4.4. ❌ Cashier UseCases

**Arquivos:**

- `src/modules/cashier/use-cases/open-cashier-session.use-case.ts`
- `src/modules/cashier/use-cases/close-cashier-session.use-case.ts`
- `src/modules/cashier/use-cases/find-cashier-session.use-case.ts`

### 4.5. ❌ Sale UseCases

**Arquivos:**

- `src/modules/sales/use-cases/create-sale.use-case.ts`
- `src/modules/sales/use-cases/find-all-sales.use-case.ts`
- `src/modules/sales/use-cases/find-sale-by-uuid.use-case.ts`
- `src/modules/sales/use-cases/get-sale-receipt.use-case.ts`

---

## ⚠️ 5. CONTROLLERS - PENDENTE

### 5.1. ❌ CategoryController

**Arquivo:** `src/modules/categories/category.controller.ts`

**Mudanças Necessárias:**

```typescript
@Post()
async create(
  @Body() createCategoryDto: CreateCategoryDto,
  @AuthUser() currentUser: UserEntity,  // ✅ Adicionar parâmetro
) {
  const category = await this.createCategoryUseCase.execute(createCategoryDto, currentUser);
  return CategoryMapper.toResponse(category);
}

@Get()
async findAll(@AuthUser() currentUser: UserEntity) {  // ✅ Adicionar parâmetro
  const categories = await this.findAllCategoriesUseCase.execute(currentUser);
  return ResponseApiMapper.toResponse({
    statusCode: HttpStatus.OK,
    message: 'Operação realizada com sucesso!',
    data: {
      items: categories.map((category) => CategoryMapper.toResponse(category)),
      _links: CategoryMapper.toLinksDefault()._links,
    },
  });
}

// Similar para: findOne, update, delete
```

### 5.2. ❌ ProductController

### 5.3. ❌ StockController

### 5.4. ❌ CashierController

### 5.5. ❌ SaleController

---

## ⚠️ 6. MIGRATION DO BANCO DE DADOS - PENDENTE

### 6.1. Criar Migration

```bash
# No ambiente de desenvolvimento
npx prisma migrate dev --name add_customer_license_tracking

# Ou criar migration SQL manualmente
npx prisma migrate diff \
  --from-empty \
  --to-schema-datamodel prisma/schema.prisma \
  --script > prisma/migrations/YYYYMMDD_add_customer_license_tracking/migration.sql
```

### 6.2. SQL da Migration (Estimado)

```sql
-- Adicionar coluna customer_license_id nas tabelas
ALTER TABLE "categories" ADD COLUMN "customer_license_id" BIGINT NOT NULL DEFAULT 1;
ALTER TABLE "products" ADD COLUMN "customer_license_id" BIGINT NOT NULL DEFAULT 1;
ALTER TABLE "stock_movements" ADD COLUMN "customer_license_id" BIGINT NOT NULL DEFAULT 1;
ALTER TABLE "cashier_sessions" ADD COLUMN "customer_license_id" BIGINT NOT NULL DEFAULT 1;
ALTER TABLE "sales" ADD COLUMN "customer_license_id" BIGINT NOT NULL DEFAULT 1;

-- Adicionar foreign keys
ALTER TABLE "categories" ADD CONSTRAINT "categories_customer_license_id_fkey"
  FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "products" ADD CONSTRAINT "products_customer_license_id_fkey"
  FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_customer_license_id_fkey"
  FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "cashier_sessions" ADD CONSTRAINT "cashier_sessions_customer_license_id_fkey"
  FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "sales" ADD CONSTRAINT "sales_customer_license_id_fkey"
  FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Remover unique constraints antigas
ALTER TABLE "categories" DROP CONSTRAINT IF EXISTS "categories_name_key";
ALTER TABLE "products" DROP CONSTRAINT IF EXISTS "products_internal_code_key";
ALTER TABLE "products" DROP CONSTRAINT IF EXISTS "products_barcode_key";

-- Adicionar unique constraints compostas
ALTER TABLE "categories" ADD CONSTRAINT "categories_name_customer_license_id_key"
  UNIQUE ("name", "customer_license_id");

ALTER TABLE "products" ADD CONSTRAINT "products_internal_code_customer_license_id_key"
  UNIQUE ("internal_code", "customer_license_id");

ALTER TABLE "products" ADD CONSTRAINT "products_barcode_customer_license_id_key"
  UNIQUE ("barcode", "customer_license_id");
```

---

## 📋 7. CHECKLIST DE IMPLEMENTAÇÃO

### Fase 1: Schema e Entidades ✅

- [x] Atualizar schema Prisma
- [x] Atualizar entidades TypeScript
- [x] Gerar Prisma Client

### Fase 2: Repositories ⚠️

- [x] CategoryRepository
- [ ] ProductRepository
- [ ] StockRepository
- [ ] CashierRepository
- [ ] SaleRepository

### Fase 3: UseCases ❌

- [ ] Category UseCases (5 arquivos)
- [ ] Product UseCases (5 arquivos)
- [ ] Stock UseCases (4 arquivos)
- [ ] Cashier UseCases (3 arquivos)
- [ ] Sale UseCases (4 arquivos)

### Fase 4: Controllers ❌

- [ ] CategoryController
- [ ] ProductController
- [ ] StockController
- [ ] CashierController
- [ ] SaleController

### Fase 5: Migration ❌

- [ ] Criar migration do Prisma
- [ ] Aplicar migration no banco de dados
- [ ] Seed: Atualizar dados existentes com customerLicenseId padrão

### Fase 6: Testes ❌

- [ ] Compilar projeto sem erros
- [ ] Testar criação de categorias
- [ ] Testar criação de produtos
- [ ] Testar isolamento de dados por licença
- [ ] Testar todas as rotas

---

## 🎯 8. PRINCÍPIOS MANTIDOS

### Clean Architecture ✅

- **Entities**: Representam as entidades de negócio
- **Repositories**: Acesso a dados isolado
- **UseCases**: Lógica de negócio centralizada
- **Controllers**: Entrada de dados HTTP

### SOLID ✅

- **S**: Cada UseCase tem uma única responsabilidade
- **O**: Extensível sem modificar código existente
- **L**: Entities seguem contratos base
- **I**: Interfaces específicas para cada repository
- **D**: Dependência de abstrações, não implementações

### Multi-Tenancy ✅

- Isolamento de dados por `customerLicenseId`
- Validação de acesso em todos os UseCases
- Constraints únicos compostos (name + customerLicenseId)

---

## 🚀 9. PRÓXIMOS PASSOS

1. **Implementar Repositories restantes** (Product, Stock, Cashier, Sale)
2. **Atualizar todos os UseCases** para receber `currentUser`
3. **Atualizar todos os Controllers** para passar `@AuthUser()`
4. **Criar e aplicar migration do Prisma**
5. **Atualizar seed com customerLicenseId padrão**
6. **Compilar e testar o projeto**
7. **Documentar exemplos de uso**

---

## 📚 10. REFERÊNCIAS

- [Prisma Relations](https://www.prisma.io/docs/orm/prisma-schema/data-model/relations)
- [NestJS Guards](https://docs.nestjs.com/guards)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Multi-Tenancy Patterns](https://docs.microsoft.com/en-us/azure/architecture/guide/multitenant/considerations/tenancy-models)

---

**Última Atualização:** 2026-01-20
**Autor:** OpenCode AI Agent
**Status:** 40% Completo
