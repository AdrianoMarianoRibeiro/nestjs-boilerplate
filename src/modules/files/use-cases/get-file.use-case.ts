import { Injectable, HttpStatus } from '@nestjs/common';
import { FileRepository } from '../repositories/file.repository';
import { FileUrlService } from '../../../common/services/file-url.service';
import { FileEntity } from '../entities/file.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';

/**
 * Use Case para obter arquivo do storage
 * Segue Single Responsibility Principle (SRP) - apenas lógica de busca de arquivo
 * Segue Use Case pattern - representa uma ação do usuário no sistema
 * Segue Dependency Inversion Principle (DIP) - depende de abstrações (repository)
 */
@Injectable()
export class GetFileUseCase {
  constructor(
    private readonly fileRepository: FileRepository,
    private readonly fileUrlService: FileUrlService,
  ) {}

  /**
   * Executa o caso de uso de buscar arquivo
   * @param filename Nome/path completo do arquivo
   * @returns FileEntity com stream e metadados
   */
  async execute(filename: string): Promise<FileEntity> {
    // Validar entrada
    if (!filename || filename.trim() === '') {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'Nome do arquivo é obrigatório',
      });
    }

    // Sanitizar filename (remover caracteres perigosos)
    const sanitizedFilename = this.sanitizeFilename(filename);

    // Log para auditoria/debug
    console.log(`📥 Buscando arquivo: "${sanitizedFilename}"`);

    // Buscar arquivo no repositório
    const fileResult =
      await this.fileRepository.findByFilename(sanitizedFilename);

    // Gerar URL pública
    const publicUrl = this.fileUrlService.generatePublicUrl(sanitizedFilename);

    // Retornar entidade de domínio
    return new FileEntity({
      filename: sanitizedFilename,
      publicUrl,
      contentType: fileResult.metadata.contentType,
      size: fileResult.metadata.size,
      lastModified: fileResult.metadata.lastModified,
      stream: fileResult.stream,
    } as any);
  }

  /**
   * Sanitiza o nome do arquivo para prevenir path traversal
   * Remove caracteres perigosos como ../ e caracteres especiais
   */
  private sanitizeFilename(filename: string): string {
    // Remover espaços do início e fim
    let sanitized = filename.trim();

    // Remover tentativas de path traversal
    sanitized = sanitized.replace(/\.\./g, '');

    // Remover múltiplas barras consecutivas
    sanitized = sanitized.replace(/\/+/g, '/');

    // Remover barra inicial se houver
    if (sanitized.startsWith('/')) {
      sanitized = sanitized.substring(1);
    }

    return sanitized;
  }
}
