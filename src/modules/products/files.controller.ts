import {
  Controller,
  Get,
  Param,
  HttpCode,
  HttpStatus,
  Req,
} from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { MinioStorageService } from '../../common/services/minio-storage.service';
import { CustomException } from '../../common/exceptions/custom.exception';
import { Public } from '../../common/decorators/public.decorator';
import { ApiTags, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';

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
  async getFile(@Req() request: FastifyRequest) {
    try {
      // Extrair o caminho do arquivo da URL
      const url = request.url;
      const filename = url.replace('/api/v1/files/', '');

      const stream = await this.minioStorageService.downloadFile(filename);
      const reply = (request as any).raw.res;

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

      reply.setHeader('Content-Type', contentType);
      reply.setHeader('Cache-Control', 'public, max-age=31536000');

      return stream;
    } catch (error: unknown) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Arquivo não encontrado',
      });
    }
  }
}
