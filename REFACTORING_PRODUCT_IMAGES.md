# Refatoração: Upload de Imagens em Produtos

## Status: ✅ COMPLETADO

### Data: 2026-02-09

---

## Objetivo

Refatorar a API de cadastro de produtos para suportar upload de até 3 imagens (opcional), utilizando Fastify com multipart/form-data e seguindo princípios de Clean Architecture e SOLID.

---

## Implementação Realizada

### 1. ✅ Dependências Instaladas

- `@fastify/multipart@9.4.0` - Para processamento de upload de arquivos no Fastify

### 2. ✅ Novo Service: FileStorageService

**Arquivo:** `src/common/services/file-storage.service.ts`

**Responsabilidades (Single Responsibility Principle):**
- Validar tipos de arquivo (apenas imagens: jpg, jpeg, png, webp)
- Validar tamanho máximo (5MB por imagem)
- Gerar nomes únicos de arquivos usando UUID
- Salvar arquivos no diretório `uploads/products`
- Deletar arquivos (para rollback em caso de erro)

**Métodos principais:**
- `saveProductImages(files: MultipartFile[]): Promise<IStoredFile[]>`
- `deleteFile(relativePath: string): Promise<void>`
- `deleteFiles(relativePaths: string[]): Promise<void>`

**Validações:**
- Máximo 3 imagens por produto
- Formatos aceitos: JPG, JPEG, PNG, WEBP
- Tamanho máximo: 5MB por imagem
- Rollback automático em caso de erro

### 3. ✅ DTO Atualizado

**Arquivo:** `src/modules/products/dto/create-product.dto.ts`

- Removido decorators `@ApiProperty` (documentação agora no Swagger decorator)
- Mantido validações `class-validator`
- DTO limpo e focado apenas em validação

### 4. ✅ Controller Refatorado

**Arquivo:** `src/modules/products/product.controller.ts`

**Mudanças:**
- Método `create()` agora processa `multipart/form-data` manualmente
- Usa `@Req() request: FastifyRequest` para acessar o request nativo do Fastify
- Processa campos do formulário e arquivos separadamente
- Valida DTO usando `class-validator` manualmente
- Converte campos numéricos corretamente
- Passa imagens para o UseCase

**Exemplo de uso:**
```typescript
const parts = request.parts();
const formData: Record<string, any> = {};
const images: any[] = [];

for await (const part of parts) {
  if (part.type === 'file') {
    images.push(part);
  } else {
    formData[part.fieldname] = part.value;
  }
}
```

### 5. ✅ UseCase Refatorado

**Arquivo:** `src/modules/products/use-cases/create-product.use-case.ts`

**Mudanças (Dependency Inversion Principle):**
- Injeção de `FileStorageService` no construtor
- Novo parâmetro opcional: `images?: MultipartFile[]`
- Processa imagens antes de criar o produto
- Implementa rollback: deleta imagens salvas se a criação do produto falhar

**Fluxo:**
1. Valida customerLicenseId
2. Valida categoria e códigos
3. Salva imagens (se fornecidas)
4. Cria produto com caminhos das imagens
5. Em caso de erro: deleta imagens salvas

### 6. ✅ Repository Refatorado

**Arquivo:** `src/modules/products/repositories/product.repository.ts`

**Mudanças:**
- Método `create()` agora aceita `imagePaths?: string[]`
- Usa transação Prisma para atomicidade (produto + imagens)
- Cria registros na tabela `FileProduct` dentro da transação
- Retorna produto com imagens incluídas

**Código da transação:**
```typescript
const product = await this.prisma.$transaction(async (prismaTransaction) => {
  const createdProduct = await prismaTransaction.product.create({...});

  if (imagePaths && imagePaths.length > 0) {
    await prismaTransaction.fileProduct.createMany({
      data: imagePaths.map((path) => ({
        path,
        productId: createdProduct.id,
      })),
    });
  }

  return await prismaTransaction.product.findUnique({
    where: { id: createdProduct.id },
    include: { files: true },
  });
});
```

### 7. ✅ Documentação Swagger Refatorada

**Arquivo:** `src/common/decorators/docs/swagger/products.decorator.ts`

**Melhorias no `ApiCreateProduct()`:**
- Documentação completa em português
- Tabela com todos os parâmetros do formulário
- Especificações de imagens (formatos, tamanho, quantidade)
- Exemplo de uso com cURL
- Todas as validações documentadas
- Todos os códigos de status HTTP documentados
- Descrição detalhada do retorno

### 8. ✅ Module Atualizado

**Arquivo:** `src/modules/products/products.module.ts`

- Adicionado `FileStorageService` aos providers

### 9. ✅ Fastify Configurado

**Arquivo:** `src/main.ts`

**Plugins registrados:**
1. `@fastify/multipart` - Upload de arquivos
   - Limite: 5MB por arquivo
   - Máximo 3 arquivos

2. `@fastify/static` - Servir arquivos estáticos
   - Diretório: `uploads/`
   - Prefix: `/uploads/`
   - Imagens acessíveis via: `http://localhost:3335/uploads/products/uuid.jpg`

### 10. ✅ Estrutura de Diretórios

```
uploads/
  ├── .gitignore         # Ignora uploads mas mantém estrutura
  └── products/
      └── .gitkeep       # Mantém diretório no Git
```

---

## Princípios Aplicados

### Clean Architecture ✅

**Camadas respeitadas:**
- **Entities**: `ProductEntity`, `FileProductEntity` (domínio)
- **Use Cases**: `CreateProductUseCase` (lógica de negócio)
- **Repositories**: `ProductRepository` (acesso a dados)
- **Controllers**: `ProductController` (HTTP layer)
- **Services**: `FileStorageService` (serviço de infraestrutura)

### SOLID ✅

**S - Single Responsibility:**
- `FileStorageService`: apenas gerenciamento de arquivos
- `CreateProductUseCase`: apenas lógica de negócio de criação
- `ProductRepository`: apenas acesso a dados

**O - Open/Closed:**
- Extensível sem modificar código existente
- Imagens são opcionais, não quebra funcionalidade existente

**L - Liskov Substitution:**
- Entities seguem contratos base (`BaseEntity`)

**I - Interface Segregation:**
- Interfaces específicas (`IFileValidationOptions`, `IStoredFile`)

**D - Dependency Inversion:**
- UseCase depende de abstrações (repositories e services injetados)

### Design Patterns ✅

**1. Repository Pattern:**
- Isolamento de acesso a dados

**2. Service Pattern:**
- `FileStorageService` encapsula lógica de armazenamento

**3. Transaction Script:**
- Transação Prisma para atomicidade

**4. Rollback Pattern:**
- Desfaz operações em caso de erro (deleta imagens salvas)

---

## Validações Implementadas

### Imagens:
- ✅ Tipos MIME permitidos: `image/jpeg`, `image/jpg`, `image/png`, `image/webp`
- ✅ Tamanho máximo: 5MB por imagem
- ✅ Quantidade máxima: 3 imagens
- ✅ Upload opcional (pode criar produto sem imagens)

### Produto:
- ✅ Nome obrigatório
- ✅ Preço de venda obrigatório (número >= 0)
- ✅ Preço de custo obrigatório (número >= 0)
- ✅ Categoria obrigatória (UUID válido)
- ✅ Quantidade de estoque opcional (número >= 0)
- ✅ Código interno opcional (único por licença)
- ✅ Código de barras opcional (único por licença)

### Segurança:
- ✅ Autenticação JWT obrigatória
- ✅ Roles: ADMIN ou OPERATOR
- ✅ Isolamento por `customerLicenseId` (multi-tenancy)
- ✅ Validação de licença do usuário
- ✅ Nomes de arquivo únicos (UUID)

---

## Testes de Compilação

```bash
✅ pnpm typecheck  # Passou
✅ pnpm build      # Passou
```

---

## Como Testar

### 1. Usando cURL

```bash
curl -X POST "http://localhost:3335/api/v1/products" \
  -H "Authorization: Bearer SEU_TOKEN_JWT" \
  -F "name=Camiseta Polo Masculina" \
  -F "salePrice=89.90" \
  -F "costPrice=45.00" \
  -F "categoryId=018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b" \
  -F "stockQuantity=50" \
  -F "internalCode=CAM-POLO-001" \
  -F "barcode=7891234567890" \
  -F "images=@foto1.jpg" \
  -F "images=@foto2.jpg"
```

### 2. Usando Postman

1. Método: POST
2. URL: `http://localhost:3335/api/v1/products`
3. Headers:
   - `Authorization: Bearer SEU_TOKEN_JWT`
4. Body: form-data
   - `name`: Camiseta Polo Masculina
   - `salePrice`: 89.90
   - `costPrice`: 45.00
   - `categoryId`: 018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b
   - `stockQuantity`: 50
   - `internalCode`: CAM-POLO-001
   - `barcode`: 7891234567890
   - `images`: [selecionar arquivo 1]
   - `images`: [selecionar arquivo 2]

### 3. Acessar Imagens

Após criar o produto, as imagens estarão disponíveis em:
```
http://localhost:3335/uploads/products/uuid-da-imagem.jpg
```

---

## Estrutura de Resposta

```json
{
  "uuid": "018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b",
  "name": "Camiseta Polo Masculina",
  "salePrice": 89.90,
  "costPrice": 45.00,
  "status": "ACTIVE",
  "stockQuantity": 50,
  "internalCode": "CAM-POLO-001",
  "barcode": "7891234567890",
  "files": [
    {
      "uuid": "...",
      "path": "/uploads/products/uuid-1.jpg",
      "createdAt": "2026-02-09T...",
      "updatedAt": "2026-02-09T..."
    },
    {
      "uuid": "...",
      "path": "/uploads/products/uuid-2.jpg",
      "createdAt": "2026-02-09T...",
      "updatedAt": "2026-02-09T..."
    }
  ],
  "_links": [
    { "rel": "self", "method": "GET", "href": "/products/..." },
    { "rel": "update", "method": "PUT", "href": "/products/..." },
    { "rel": "delete", "method": "DELETE", "href": "/products/..." },
    { "rel": "all", "method": "GET", "href": "/products" }
  ]
}
```

---

## Melhorias Futuras (Opcional)

1. ✨ Adicionar redimensionamento de imagens (thumbnails)
2. ✨ Suporte a mais formatos (GIF, SVG)
3. ✨ Upload para cloud storage (AWS S3, Google Cloud Storage)
4. ✨ Compressão automática de imagens
5. ✨ Validação de dimensões mínimas/máximas
6. ✨ Marcas d'água em imagens
7. ✨ API para editar/deletar imagens individualmente

---

## Arquivos Modificados/Criados

### Criados:
- `src/common/services/file-storage.service.ts`
- `uploads/.gitignore`
- `uploads/products/.gitkeep`
- `REFACTORING_PRODUCT_IMAGES.md`

### Modificados:
- `package.json` (+ @fastify/multipart)
- `src/modules/products/dto/create-product.dto.ts`
- `src/modules/products/product.controller.ts`
- `src/modules/products/use-cases/create-product.use-case.ts`
- `src/modules/products/repositories/product.repository.ts`
- `src/common/decorators/docs/swagger/products.decorator.ts`
- `src/modules/products/products.module.ts`
- `src/main.ts`

---

## Conclusão

Refatoração concluída com sucesso seguindo:
- ✅ Clean Architecture
- ✅ Princípios SOLID
- ✅ Design Patterns apropriados
- ✅ Boas práticas de programação
- ✅ Documentação completa em português
- ✅ Código limpo e manutenível
- ✅ Segurança (validações, autenticação, multi-tenancy)
- ✅ Rollback em caso de erro
- ✅ Transações para atomicidade
- ✅ Uso exclusivo do Fastify (sem Express)

**Autor:** Claude Code (Sonnet 4.5)
**Data:** 2026-02-09
