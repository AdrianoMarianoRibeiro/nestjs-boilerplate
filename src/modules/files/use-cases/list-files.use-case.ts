import { Injectable, HttpStatus } from '@nestjs/common';
import { FileRepository } from '../repositories/file.repository';
import { FileUrlService } from '../../../common/services/file-url.service';
import { FileEntity } from '../entities/file.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';

/**
 * Use Case para listar arquivos de uma pasta
 * Segue Single Responsibility Principle (SRP) - apenas lógica de listagem
 * Segue Use Case pattern - representa ação do usuário
 */
@Injectable()
export class ListFilesUseCase {
  constructor(
    private readonly fileRepository: FileRepository,
    private readonly fileUrlService: FileUrlService,
  ) {}

  /**
   * Executa o caso de uso de listar arquivos
   * @param folderPath Caminho da pasta (ex: "products/")
   * @returns Array de FileEntity com metadados
   */
  async execute(folderPath: string): Promise<FileEntity[]> {
    // Validar entrada
    if (!folderPath || folderPath.trim() === '') {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'Caminho da pasta é obrigatório',
      });
    }

    // Garantir que termina com /
    const normalizedPath = folderPath.endsWith('/')
      ? folderPath
      : `${folderPath}/`;

    // Log para auditoria/debug
    console.log(`📂 Listando arquivos em: "${normalizedPath}"`);

    // Buscar arquivos no repositório
    const filesMetadata = await this.fileRepository.listFiles(normalizedPath);

    // Transformar em entidades de domínio com URLs públicas
    return filesMetadata.map(
      (metadata) =>
        new FileEntity({
          filename: metadata.filename,
          publicUrl: this.fileUrlService.generatePublicUrl(metadata.filename),
          contentType: metadata.contentType,
          size: metadata.size,
          lastModified: metadata.lastModified,
        }),
    );
  }
}
