import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags, ApiParam } from '@nestjs/swagger';

/**
 * Decorator Swagger para endpoint de download de arquivo
 */
export function ApiGetFile() {
  return applyDecorators(
    ApiTags('Files'),
    ApiOperation({
      summary: 'Baixar arquivo do storage',
      description: `
**Como usar esta API:**

Endpoint público para download de arquivos armazenados no MinIO.

**Método HTTP:** GET

**Parâmetros de URL:**

O caminho completo do arquivo após \`/api/v1/files/\`

**Exemplo de uso:**
\`\`\`bash
GET /api/v1/files/products/019c4537-f2c9-7131-8f08-7b929aededd6.png
\`\`\`

**Características:**
- ✅ Rota pública (não requer autenticação)
- ✅ Cache habilitado (max-age: 1 ano)
- ✅ Content-Type automático baseado na extensão
- ✅ Suporta múltiplos formatos (imagens, documentos, vídeos, etc.)

**Formatos suportados:**
- **Imagens:** JPG, PNG, WEBP, GIF, SVG
- **Documentos:** PDF, DOC, DOCX, XLS, XLSX
- **Vídeos:** MP4, AVI
- **Áudios:** MP3, WAV
- **Outros:** TXT, CSV

**Headers de resposta:**
- \`Content-Type\`: Tipo MIME do arquivo
- \`Cache-Control\`: public, max-age=31536000

**Segurança:**
- Proteção contra path traversal (../)
- Sanitização automática de nomes de arquivo
- Validação de caracteres permitidos
      `,
    }),
    ApiParam({
      name: '*',
      description: 'Caminho completo do arquivo (ex: products/uuid.png)',
      required: true,
      type: 'string',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Arquivo retornado com sucesso',
      content: {
        'image/png': {
          schema: {
            type: 'string',
            format: 'binary',
          },
        },
        'image/jpeg': {
          schema: {
            type: 'string',
            format: 'binary',
          },
        },
        'application/pdf': {
          schema: {
            type: 'string',
            format: 'binary',
          },
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Arquivo não encontrado',
      schema: {
        example: {
          statusCode: 404,
          message: 'Atenção!',
          data: 'Arquivo "products/uuid.png" não encontrado',
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Nome do arquivo inválido',
      schema: {
        example: {
          statusCode: 400,
          message: 'Atenção!',
          data: 'O caminho do arquivo contém caracteres inválidos',
        },
      },
    }),
  );
}

/**
 * Decorator Swagger para endpoint de listagem de arquivos
 */
export function ApiListFiles() {
  return applyDecorators(
    ApiTags('Files'),
    ApiOperation({
      summary: 'Listar arquivos de uma pasta',
      description: `
**Como usar esta API:**

Lista todos os arquivos em uma pasta específica do storage.

**Método HTTP:** GET

**Parâmetros de Query:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|-------------|-----------|
| folderPath | string | Sim | Caminho da pasta (deve terminar com /) |

**Exemplo de uso:**
\`\`\`bash
GET /api/v1/files/list?folderPath=products/
\`\`\`

**Resposta:**
\`\`\`json
{
  "items": [
    {
      "filename": "products/019c4537-f2c9-7131.png",
      "publicUrl": "http://localhost:3335/api/v1/files/products/019c4537-f2c9-7131.png",
      "contentType": "image/png"
    }
  ],
  "total": 1
}
\`\`\`

**Casos de uso:**
- Listar todas as imagens de produtos
- Verificar arquivos disponíveis em uma pasta
- Auditoria de arquivos armazenados
      `,
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Lista de arquivos retornada com sucesso',
      schema: {
        example: {
          items: [
            {
              filename: 'products/019c4537-f2c9-7131.png',
              publicUrl:
                'http://localhost:3335/api/v1/files/products/019c4537-f2c9-7131.png',
              contentType: 'image/png',
              size: 1024567,
              lastModified: '2024-02-10T12:00:00Z',
            },
          ],
          total: 1,
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Caminho da pasta inválido',
      schema: {
        example: {
          statusCode: 400,
          message: 'Atenção!',
          data: 'Caminho da pasta é obrigatório',
        },
      },
    }),
  );
}
