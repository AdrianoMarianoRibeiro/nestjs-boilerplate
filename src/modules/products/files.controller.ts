import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Req,
  StreamableFile,
  Res,
} from '@nestjs/common';
import type { FastifyRequest, FastifyReply } from 'fastify';
import { MinioStorageService } from '../../common/services/minio-storage.service';
import { CustomException } from '../../common/exceptions/custom.exception';
import { Public } from '../../common/decorators/public.decorator';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

/**
 * Controller responsável por servir arquivos armazenados no MinIO
 * Segue Single Responsibility Principle - apenas servir arquivos
 */
@ApiTags('Files')
@Controller('files')
export class FilesController {
  constructor(private readonly minioStorageService: MinioStorageService) {}

  /**
   * Endpoint para servir arquivos do MinIO
   * Rota pública (não requer autenticação) para permitir visualização de imagens
   * Usa wildcard para capturar caminhos completos (ex: products/uuid.jpg)
   */
  @Public()
  @Get('*')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Obter arquivo do storage',
    description:
      'Retorna um arquivo (imagem) armazenado no MinIO. Rota pública para permitir visualização de produtos.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Arquivo retornado com sucesso',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Arquivo não encontrado',
  })
  async getFile(
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ): Promise<StreamableFile> {
    try {
      // Extrair o caminho do arquivo da URL
      // Remove o prefixo /api/v1/files/ ou apenas /files/ dependendo da configuração
      const url = request.url;
      let filename = url;

      // Tentar remover diferentes prefixos possíveis
      const prefixes = ['/api/v1/files/', '/files/', 'api/v1/files/', 'files/'];
      for (const prefix of prefixes) {
        if (filename.startsWith(prefix)) {
          filename = filename.substring(prefix.length);
          break;
        }
      }

      // Remover query strings se existirem
      const queryIndex = filename.indexOf('?');
      if (queryIndex !== -1) {
        filename = filename.substring(0, queryIndex);
      }

      // Log para debug (remover em produção)
      console.log(`🔍 Buscando arquivo: "${filename}" (URL original: ${url})`);

      // O MinIO retorna um NodeJS.ReadableStream que é compatível com Readable do Node
      const stream = await this.minioStorageService.downloadFile(filename);

      // Detectar tipo MIME baseado na extensão
      const extension = filename.split('.').pop()?.toLowerCase();
      const mimeTypes: Record<string, string> = {
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        png: 'image/png',
        webp: 'image/webp',
      };

      const contentType =
        mimeTypes[extension || ''] || 'application/octet-stream';

      // Definir headers usando reply do Fastify
      reply.header('Content-Type', contentType);
      reply.header('Cache-Control', 'public, max-age=31536000');

      console.log(`✅ Arquivo "${filename}" servido com sucesso`);

      // Retornar StreamableFile que funciona com Fastify e Express
      // Cast para Readable pois MinIO retorna NodeJS.ReadableStream compatível
      return new StreamableFile(stream as any);
    } catch (error: unknown) {
      // Log do erro para debug
      console.error('❌ Erro ao servir arquivo:', error);

      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Arquivo não encontrado',
      });
    }
  }
}
