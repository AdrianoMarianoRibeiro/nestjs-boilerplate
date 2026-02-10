import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import {
  ApiGetFile,
  ApiListFiles,
} from 'src/common/decorators/docs/swagger/files-swagger.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { ListFilesQueryDto } from './dto/list-files-query.dto';
import { FileMapper } from './mappers/file.mapper';
import { GetFileUseCase } from './use-cases/get-file.use-case';
import { ListFilesUseCase } from './use-cases/list-files.use-case';

/**
 * Controller para gerenciamento de arquivos
 * Segue Clean Architecture - sem lógica de negócio, apenas orquestração
 * Segue Single Responsibility Principle - apenas manipulação de requests/responses
 * Segue Dependency Inversion Principle - depende de abstrações (Use Cases)
 *
 * Responsabilidades:
 * - Receber requisições HTTP
 * - Validar entrada (DTOs)
 * - Delegar para Use Cases
 * - Formatar resposta (via Mapper)
 * - Definir headers HTTP
 */
@Controller('files')
export class FilesController {
  constructor(
    private readonly getFileUseCase: GetFileUseCase,
    private readonly listFilesUseCase: ListFilesUseCase,
  ) {}

  /**
   * Endpoint para download de arquivo
   * Rota pública - não requer autenticação
   *
   * @param request Request do Fastify para extrair path
   * @param reply Reply do Fastify para definir headers
   * @returns StreamableFile com o conteúdo do arquivo
   */
  @Public()
  @Get('*')
  @HttpCode(HttpStatus.OK)
  @ApiGetFile()
  async downloadFile(
    @Req() request: FastifyRequest,
    @Res() reply: FastifyReply,
  ): Promise<void> {
    // Extrair filename da URL
    const filename = this.extractFilenameFromUrl(request.url);

    // Executar Use Case (contém toda a lógica de negócio)
    const fileEntity = await this.getFileUseCase.execute(filename);

    // Definir headers HTTP
    reply.header('Content-Type', fileEntity.contentType);
    reply.header('Cache-Control', 'public, max-age=31536000'); // Cache de 1 ano
    reply.header(
      'Content-Disposition',
      `inline; filename="${this.getBasename(fileEntity.filename)}"`,
    );

    // Se tiver tamanho, adicionar Content-Length
    if (fileEntity.size) {
      reply.header('Content-Length', fileEntity.size.toString());
    }

    // Enviar stream diretamente para o Fastify
    // Fastify suporta streams nativamente sem necessidade de StreamableFile
    reply.send(fileEntity.stream);
  }

  /**
   * Endpoint para listar arquivos de uma pasta
   * Útil para debug e administração
   *
   * @param queryDto DTO com path da pasta
   * @returns Lista de arquivos com metadados
   */
  @Public()
  @Get('list')
  @HttpCode(HttpStatus.OK)
  @ApiListFiles()
  async listFiles(@Query() queryDto: ListFilesQueryDto) {
    // Executar Use Case
    const files = await this.listFilesUseCase.execute(queryDto.folderPath);

    // Transformar para resposta via Mapper
    return FileMapper.toListResponse(files);
  }

  /**
   * Extrai o filename da URL removendo o prefixo /api/v1/files/
   * Método privado - encapsulamento da lógica de extração
   */
  private extractFilenameFromUrl(url: string): string {
    // Remover query strings
    const cleanUrl = url.split('?')[0];

    // Tentar remover diferentes prefixos possíveis
    const prefixes = ['/api/v1/files/', '/files/', 'api/v1/files/', 'files/'];

    for (const prefix of prefixes) {
      if (cleanUrl.startsWith(prefix)) {
        return cleanUrl.substring(prefix.length);
      }
    }

    return cleanUrl;
  }

  /**
   * Extrai o nome base do arquivo (sem path)
   * Exemplo: "products/uuid.png" -> "uuid.png"
   */
  private getBasename(filepath: string): string {
    return filepath.split('/').pop() || filepath;
  }
}
