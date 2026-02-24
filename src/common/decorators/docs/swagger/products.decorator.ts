import { applyDecorators, HttpStatus } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

export function ApiCreateProduct() {
  return applyDecorators(
    ApiTags('Product'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Cadastrar um novo produto',
      description: `
**Como usar esta API:**

Cadastra um novo produto no catálogo do sistema com suporte a upload de até 3 imagens.

**Método HTTP:** POST

**Content-Type:** multipart/form-data

**Parâmetros do Formulário:**

| Campo | Tipo | Obrigatório | Descrição | Exemplo |
|-------|------|-------------|-----------|---------|
| name | string | Sim | Nome do produto | "Camiseta Polo Masculina" |
| salePrice | number | Sim | Preço de venda em reais (mínimo: 0) | 89.90 |
| costPrice | number | Sim | Preço de custo em reais (mínimo: 0) | 45.00 |
| categoryId | string (UUID) | Sim | UUID da categoria do produto | "018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b" |
| stockQuantity | number | Não | Quantidade inicial em estoque (mínimo: 0) | 50 |
| internalCode | string | Não | Código interno para controle da loja | "CAM-POLO-001" |
| barcode | string | Não | Código de barras EAN/UPC | "7891234567890" |
| status | string | Não | Status do produto: ACTIVE ou INACTIVE (padrão: ACTIVE) | "ACTIVE" |
| images | file[] | Não | Array de imagens do produto (máximo 3) | [arquivo1.jpg, arquivo2.png] |

**Imagens:**
- Formatos aceitos: JPG, JPEG, PNG, WEBP

- Tamanho máximo por imagem: 5MB

- Quantidade máxima: 3 imagens

- Campo opcional (pode criar produto sem imagens)

- Armazenamento: MinIO Object Storage

- URLs pré-assinadas com validade de 7 dias

**Exemplo de uso com cURL:**
\`\`\`bash
curl -X POST "http://localhost:3335/api/v1/products" \\
  -H "Authorization: Bearer SEU_TOKEN_JWT" \\
  -F "name=Camiseta Polo Masculina" \\
  -F "salePrice=89.90" \\
  -F "costPrice=45.00" \\
  -F "categoryId=018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b" \\
  -F "stockQuantity=50" \\
  -F "internalCode=CAM-POLO-001" \\
  -F "barcode=7891234567890" \\
  -F "images=@foto1.jpg" \\
  -F "images=@foto2.jpg"
\`\`\`

**Validações:**
- Categoria deve existir e pertencer à licença do usuário

- Código interno deve ser único por licença (se fornecido)

- Código de barras deve ser único por licença (se fornecido)

- Preços devem ser números positivos

- Quantidade de estoque deve ser número inteiro não-negativo

**Retorno:**
Produto cadastrado com links HATEOAS para operações relacionadas e URLs pré-assinadas das imagens armazenadas no MinIO.

**Acesso às imagens:**
- Via API: \`GET /api/v1/files/products/uuid-da-imagem.jpg\` (rota pública)

- Via URL pré-assinada retornada no response
      `,
    }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Produto cadastrado com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description:
        'Dados inválidos, tipo de arquivo não suportado, ou arquivo muito grande.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Categoria não encontrada.',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description:
        'Produto com código interno ou código de barras já existente.',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Usuário não está associado a nenhuma licença de cliente.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Token JWT inválido ou não fornecido.',
    }),
  );
}

export function ApiUpdateProductImages() {
  return applyDecorators(
    ApiTags('Product'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Atualizar imagens de um produto',
      description: `
**Como usar esta API:**

Atualiza as imagens de um produto existente. Remove todas as imagens anteriores e adiciona as novas fornecidas.

**Método HTTP:** PATCH

**Content-Type:** multipart/form-data

**Parâmetros da URL:**

| Campo | Tipo | Obrigatório | Descrição | Exemplo |
|-------|------|-------------|-----------|---------|
| uuid | string (UUID) | Sim | UUID do produto a ser atualizado | "018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b" |

**Parâmetros do Formulário:**

| Campo | Tipo | Obrigatório | Descrição | Exemplo |
|-------|------|-------------|-----------|---------|
| images | file[] | Sim | Array de novas imagens do produto (máximo 3) | [arquivo1.jpg, arquivo2.png] |

**Imagens:**
- Formatos aceitos: JPG, JPEG, PNG, WEBP

- Tamanho máximo por imagem: 5MB

- Quantidade máxima: 3 imagens

- Substitui completamente as imagens anteriores

- Armazenamento: MinIO Object Storage

- URLs pré-assinadas com validade de 7 dias

**Exemplo de uso com cURL:**
\`\`\`bash
curl -X PATCH "http://localhost:3335/api/v1/products/018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b/images" \\
  -H "Authorization: Bearer SEU_TOKEN_JWT" \\
  -F "images=@nova_foto1.jpg" \\
  -F "images=@nova_foto2.webp" \\
  -F "images=@nova_foto3.png"
\`\`\`

**Validações:**
- Produto deve existir e pertencer à licença do usuário
- Pelo menos uma imagem deve ser fornecida
- Formatos e tamanhos das imagens devem ser válidos

**Retorno:**
Produto atualizado com as novas imagens e links HATEOAS para operações relacionadas.

**Acesso às imagens:**
- Via API: \`GET /api/v1/files/products/uuid-da-imagem.jpg\` (rota pública)
- Via URL pré-assinada retornada no response

**Rollback automático:**
Em caso de falha na atualização, as novas imagens enviadas são automaticamente removidas do storage, mantendo as imagens anteriores intactas.
      `,
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do produto cujas imagens serão atualizadas',
      type: 'string',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Imagens do produto atualizadas com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description:
        'Dados inválidos, tipo de arquivo não suportado, arquivo muito grande, ou nenhuma imagem fornecida.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Produto não encontrado.',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Usuário não está associado a nenhuma licença de cliente.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Token JWT inválido ou não fornecido.',
    }),
  );
}

export function ApiFindAllProducts() {
  return applyDecorators(
    ApiTags('Product'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Listar todos os produtos (paginado)',
      description: `
**Como usar esta API:**

Lista todos os produtos cadastrados com suporte a paginação, busca e filtros.

**Método HTTP:** GET

**Parâmetros de Query (opcionais):**

| Parâmetro | Tipo | Padrão | Descrição | Exemplo |
|-----------|------|--------|-----------|---------|
| page | number | 1 | Número da página | page=1 |
| limit | number | 10 | Quantidade de itens por página | limit=20 |
| search | string | - | Busca por nome, código interno ou código de barras | search=camiseta |

**Exemplo de uso:**
\`\`\`bash
GET /api/v1/products?page=1&limit=10&search=polo
\`\`\`

**Retorno:**
Lista paginada de produtos com:
- **images**: Array de imagens com URLs públicas (usando domínio da aplicação)
- **category**: Objeto com dados da categoria (uuid e nome)
- **meta**: Informações de paginação
- **_links**: Links HATEOAS para navegação

**Estrutura da resposta:**
\`\`\`json
{
  "statusCode": 200,
  "message": "Operação realizada com sucesso!",
  "data": {
    "items": [
      {
        "uuid": "018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b",
        "name": "Camiseta Polo Masculina",
        "salePrice": 89.90,
        "costPrice": 45.00,
        "status": "ACTIVE",
        "stockQuantity": 50,
        "internalCode": "CAM-POLO-001",
        "barcode": "7891234567890",
        "images": [
          {
            "uuid": "018d39c4-5678-7f3a-9c1e-5b6d7e8f9a0b",
            "url": "http://localhost:3335/api/v1/files/products/018d39c4-5678-7f3a.jpg",
            "createdAt": "2024-02-10T12:00:00Z",
            "updatedAt": "2024-02-10T12:00:00Z"
          }
        ],
        "category": {
          "uuid": "018d39c4-1234-7f3a-9c1e-5b6d7e8f9a0b",
          "name": "Camisetas"
        },
        "createdAt": "2024-02-10T10:00:00Z",
        "updatedAt": "2024-02-10T10:00:00Z",
        "_links": [
          { "rel": "self", "method": "GET", "href": "/products/018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b" }
        ]
      }
    ],
    "meta": {
      "totalItems": 100,
      "itemsPerPage": 10,
      "currentPage": 1,
      "totalPages": 10
    },
    "_links": [
      { "rel": "create", "method": "POST", "href": "/products" }
    ]
  }
}
\`\`\`

**Observações importantes:**
- As URLs das imagens usam o domínio da aplicação (não são URLs pré-assinadas do MinIO)
- As imagens são acessíveis via rota pública: \`GET /api/v1/files/{path}\`
- A categoria inclui apenas uuid e nome (dados essenciais)
      `,
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Lista de produtos retornada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiFindProductsForSale() {
  return applyDecorators(
    ApiTags('Product'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Listar produtos disponíveis para venda (paginado)',
      description: `
**Como usar esta API:**

Lista os produtos que estão com status ACTIVE e quantidade de estoque maior que zero, com suporte a paginação e busca.

**Método HTTP:** GET

**Parâmetros de Query (opcionais):**

| Parâmetro | Tipo | Padrão | Descrição | Exemplo |
|-----------|------|--------|-----------|---------|
| page | number | 1 | Número da página | page=1 |
| limit | number | 10 | Quantidade de itens por página | limit=20 |
| search | string | - | Busca por nome do produto, código interno, código de barras ou nome da categoria. **Aviso:** A busca só é aplicada se o termo tiver 3 ou mais caracteres. | search=camiseta |

**Retorno:**
Lista paginada de produtos disponíveis para venda. O formato de resposta é idêntico ao da listagem geral de produtos.
      `,
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Lista de produtos para venda retornada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Usuário não está associado a nenhuma licença de cliente.',
    }),
  );
}

export function ApiFindProductByUuid() {
  return applyDecorators(
    ApiTags('Product'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Buscar produto por UUID',
      description: `
**Como usar esta API:**

Retorna os detalhes completos de um produto específico através do seu UUID.

**Método HTTP:** GET

**Parâmetros de URL:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|-------------|-----------|
| uuid | string (UUID) | Sim | UUID do produto a ser buscado |

**Exemplo de uso:**
\`\`\`bash
GET /api/v1/products/018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b
\`\`\`

**Retorno:**
Produto com todos os detalhes incluindo:
- **images**: Array de imagens com URLs públicas (usando domínio da aplicação)
- **category**: Objeto com dados da categoria (uuid e nome)
- **_links**: Links HATEOAS para operações disponíveis

**Estrutura da resposta:**
\`\`\`json
{
  "uuid": "018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b",
  "name": "Camiseta Polo Masculina",
  "salePrice": 89.90,
  "costPrice": 45.00,
  "status": "ACTIVE",
  "stockQuantity": 50,
  "internalCode": "CAM-POLO-001",
  "barcode": "7891234567890",
  "images": [
    {
      "uuid": "018d39c4-5678-7f3a-9c1e-5b6d7e8f9a0b",
      "url": "http://localhost:3335/api/v1/files/products/018d39c4-5678-7f3a.jpg",
      "createdAt": "2024-02-10T12:00:00Z",
      "updatedAt": "2024-02-10T12:00:00Z"
    },
    {
      "uuid": "018d39c4-5679-7f3a-9c1e-5b6d7e8f9a0b",
      "url": "http://localhost:3335/api/v1/files/products/018d39c4-5679-7f3a.jpg",
      "createdAt": "2024-02-10T12:00:00Z",
      "updatedAt": "2024-02-10T12:00:00Z"
    }
  ],
  "category": {
    "uuid": "018d39c4-1234-7f3a-9c1e-5b6d7e8f9a0b",
    "name": "Camisetas"
  },
  "createdAt": "2024-02-10T10:00:00Z",
  "updatedAt": "2024-02-10T10:00:00Z",
  "_links": [
    { "rel": "self", "method": "GET", "href": "/products/018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b" },
    { "rel": "update", "method": "PUT", "href": "/products/018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b" },
    { "rel": "delete", "method": "DELETE", "href": "/products/018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b" },
    { "rel": "all", "method": "GET", "href": "/products" }
  ]
}
\`\`\`

**Observações importantes:**
- As URLs das imagens usam o domínio da aplicação (não são URLs pré-assinadas do MinIO)
- As imagens são acessíveis via rota pública: \`GET /api/v1/files/{path}\`
- A categoria inclui apenas uuid e nome (dados essenciais)
- Se o produto não tiver imagens, o array \`images\` estará vazio
      `,
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do produto',
      type: 'string',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Produto encontrado com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Produto não encontrado.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiUpdateProduct() {
  return applyDecorators(
    ApiTags('Product'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Atualizar dados de um produto',
      description: `
**Como usar esta API:**

Atualiza as informações de um produto existente, incluindo opcionalmente suas imagens.

**Método HTTP:** PUT

**Content-Type:** multipart/form-data

**Parâmetros da URL:**

| Campo | Tipo | Obrigatório | Descrição | Exemplo |
|-------|------|-------------|-----------|---------|
| uuid | string (UUID) | Sim | UUID do produto a ser atualizado | "018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b" |

**Parâmetros do Formulário (todos opcionais):**

| Campo | Tipo | Obrigatório | Descrição | Exemplo |
|-------|------|-------------|-----------|---------|
| name | string | Não | Nome do produto | "Camiseta Polo Masculina" |
| salePrice | number | Não | Preço de venda em reais (mínimo: 0) | 89.90 |
| costPrice | number | Não | Preço de custo em reais (mínimo: 0) | 45.00 |
| categoryId | string (UUID) | Não | UUID da categoria do produto | "018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b" |
| stockQuantity | number | Não | Quantidade em estoque (mínimo: 0) | 50 |
| internalCode | string | Não | Código interno para controle da loja | "CAM-POLO-001" |
| barcode | string | Não | Código de barras EAN/UPC | "7891234567890" |
| status | string | Não | Status do produto: ACTIVE ou INACTIVE | "ACTIVE" |
| images | file[] | Não | Array de imagens do produto (máximo 3) | [arquivo1.jpg, arquivo2.png] |

**Imagens (Opcional):**
- Formatos aceitos: JPG, JPEG, PNG, WEBP

- Tamanho máximo por imagem: 5MB

- Quantidade máxima: 3 imagens

- Se fornecido, **substitui completamente** as imagens anteriores

- As imagens antigas são removidas do storage automaticamente

- Armazenamento: MinIO Object Storage

- URLs pré-assinadas com validade de 7 dias

**Exemplo de uso com cURL:**
\`\`\`bash
# Atualizar apenas dados do produto (sem imagens)
curl -X PUT "http://localhost:3335/api/v1/products/018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b" \\
  -H "Authorization: Bearer SEU_TOKEN_JWT" \\
  -F "name=Camiseta Polo Masculina Premium" \\
  -F "salePrice=99.90"

# Atualizar dados e substituir imagens
curl -X PUT "http://localhost:3335/api/v1/products/018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b" \\
  -H "Authorization: Bearer SEU_TOKEN_JWT" \\
  -F "name=Camiseta Polo Masculina Premium" \\
  -F "salePrice=99.90" \\
  -F "images=@nova_foto1.jpg" \\
  -F "images=@nova_foto2.jpg"
\`\`\`

**Validações:**
- Produto deve existir e pertencer à licença do usuário

- Categoria deve existir e pertencer à licença do usuário (se fornecida)

- Código interno deve ser único por licença (se fornecido e diferente do atual)

- Código de barras deve ser único por licença (se fornecido e diferente do atual)

- Nome deve ser único por licença (se fornecido e diferente do atual)

- Preços devem ser números positivos

- Quantidade de estoque deve ser número inteiro não-negativo

**Retorno:**
Produto atualizado com links HATEOAS para operações relacionadas e URLs das imagens (novas ou existentes).

**Rollback automático:**
Em caso de falha na atualização, as novas imagens enviadas são automaticamente removidas do storage, mantendo os dados anteriores intactos.

**Observação importante:**
- Se você enviar imagens, as imagens antigas serão **permanentemente removidas** do storage

- Para manter as imagens existentes, não envie o campo \`images\`

- Para atualizar apenas imagens sem alterar dados, use a rota \`PATCH /products/:uuid/images\`
      `,
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do produto a ser atualizado',
      type: 'string',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Produto atualizado com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Produto não encontrado ou categoria não encontrada.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description:
        'Dados inválidos, tipo de arquivo não suportado, ou arquivo muito grande.',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description:
        'Produto com código interno, código de barras ou nome já existente.',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Usuário não está associado a nenhuma licença de cliente.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Token JWT inválido ou não fornecido.',
    }),
  );
}

export function ApiFindLowStockProducts() {
  return applyDecorators(
    ApiTags('Product'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Listar produtos com estoque baixo',
      description: `
**Como usar esta API:**

Retorna todos os produtos cujo estoque atual está igual ou abaixo da quantidade mínima configurada (\`minStockQuantity\`).

Apenas produtos com \`minStockQuantity > 0\` são avaliados. Produtos sem quantidade mínima configurada (valor padrão 0) não aparecem nesta listagem.

**Método HTTP:** GET

**Exemplo de uso:**
\`\`\`bash
GET /api/v1/products/low-stock
Authorization: Bearer SEU_TOKEN_JWT
\`\`\`

**Critério de alerta:**
- \`stockQuantity <= minStockQuantity\` E \`minStockQuantity > 0\`

**Exemplo prático:**
- Produto A: \`stockQuantity=5\`, \`minStockQuantity=10\` → **aparece** (estoque baixo)
- Produto B: \`stockQuantity=15\`, \`minStockQuantity=10\` → **não aparece** (estoque ok)
- Produto C: \`stockQuantity=0\`, \`minStockQuantity=0\` → **não aparece** (sem mínimo configurado)

**Retorno:**
Lista de produtos com estoque abaixo do mínimo, ordenados pelo menor estoque primeiro. Inclui os campos:
- \`stockQuantity\`: quantidade atual em estoque
- \`minStockQuantity\`: quantidade mínima configurada para alerta

**Acesso:** ADMIN e OPERATOR
      `,
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Lista de produtos com estoque baixo retornada com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Usuário não está associado a nenhuma licença de cliente.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Token JWT inválido ou não fornecido.',
    }),
  );
}

export function ApiDeleteProduct() {
  return applyDecorators(
    ApiTags('Product'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Remover um produto e suas imagens',
      description: `
**Como usar esta API:**

Realiza a remoção lógica (soft delete) de um produto e deleta permanentemente suas imagens do storage.

**Método HTTP:** DELETE

**Parâmetros da URL:**

| Campo | Tipo | Obrigatório | Descrição | Exemplo |
|-------|------|-------------|-----------|---------|
| uuid | string (UUID) | Sim | UUID do produto a ser removido | "018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b" |

**Exemplo de uso com cURL:**
\`\`\`bash
curl -X DELETE "http://localhost:3335/api/v1/products/018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b" \\
  -H "Authorization: Bearer SEU_TOKEN_JWT"
\`\`\`

**Operações realizadas:**
1. Busca o produto e suas imagens no banco de dados

2. Guarda os caminhos das imagens em uma variável

3. Realiza soft delete do produto (define \`deletedAt\` no banco)

4. Deleta permanentemente as imagens do MinIO storage

**Validações:**
- Produto deve existir e pertencer à licença do usuário

**Retorno:**
Status 204 No Content (sem corpo de resposta)

**Observações importantes:**
- O produto é marcado como deletado no banco (soft delete) e pode ser restaurado se necessário

- As imagens são **permanentemente removidas** do storage MinIO e não podem ser recuperadas

- Se o produto não tiver imagens, apenas o soft delete é realizado

- Em caso de erro na remoção das imagens do storage, a operação falha completamente (transação)

**Dados afetados:**
- Produto: soft delete (\`deletedAt\` definido)

- Imagens no banco: soft delete via cascade

- Arquivos no MinIO: remoção permanente
      `,
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do produto a ser removido',
      type: 'string',
    }),
    ApiResponse({
      status: HttpStatus.NO_CONTENT,
      description: 'Produto e suas imagens removidos com sucesso.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Produto não encontrado.',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Usuário não está associado a nenhuma licença de cliente.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Token JWT inválido ou não fornecido.',
    }),
    ApiResponse({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      description: 'Erro ao deletar produto e suas imagens.',
    }),
  );
}
