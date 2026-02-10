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
      summary: 'Listar todos os produtos',
      description: 'Retorna uma lista de todos os produtos cadastrados.',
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

export function ApiFindProductByUuid() {
  return applyDecorators(
    ApiTags('Product'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Buscar produto por UUID',
      description:
        'Retorna os detalhes de um produto específico através do seu UUID.',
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
      description: 'Atualiza as informações de um produto existente.',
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
      description: 'Produto não encontrado.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Dados inválidos.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Não autorizado.',
    }),
  );
}

export function ApiDeleteProduct() {
  return applyDecorators(
    ApiTags('Product'),
    ApiBearerAuth('bearer'),
    ApiOperation({
      summary: 'Remover um produto',
      description: 'Realiza a remoção lógica (soft delete) de um produto.',
    }),
    ApiParam({
      name: 'uuid',
      description: 'UUID do produto a ser removido',
      type: 'string',
    }),
    ApiResponse({
      status: HttpStatus.NO_CONTENT,
      description: 'Produto removido com sucesso.',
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
