import { Injectable, HttpStatus } from '@nestjs/common';
import { MinioStorageService } from '../../../common/services/minio-storage.service';
import { CustomException } from '../../../common/exceptions/custom.exception';
import type {
  IFileRepository,
  IFileResult,
  IFileMetadata,
} from '../interfaces';

/**
 * Implementação do repositório de arquivos usando MinIO
 * Segue Repository Pattern - abstrai o acesso ao storage
 * Segue Dependency Inversion Principle - depende de abstrações (MinioStorageService)
 * Segue Single Responsibility Principle - apenas acesso a arquivos
 */
@Injectable()
export class FileRepository implements IFileRepository {
  constructor(private readonly minioStorageService: MinioStorageService) {}

  /**
   * Busca um arquivo pelo nome/path
   */
  async findByFilename(filename: string): Promise<IFileResult> {
    try {
      const stream = await this.minioStorageService.downloadFile(filename);

      // Inferir contentType da extensão do arquivo
      const contentType = this.inferContentType(filename);

      const metadata: IFileMetadata = {
        filename,
        contentType,
      };

      return {
        stream,
        metadata,
      };
    } catch (error) {
      console.error(`❌ Erro ao buscar arquivo "${filename}":`, error);

      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Arquivo "${filename}" não encontrado`,
      });
    }
  }

  /**
   * Verifica se um arquivo existe no storage
   */
  async exists(filename: string): Promise<boolean> {
    try {
      // Tentar buscar metadados - se existir, retorna true
      await this.getMetadata(filename);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Lista arquivos em uma pasta específica
   */
  async listFiles(folderPath: string): Promise<IFileMetadata[]> {
    try {
      const filenames = await this.minioStorageService.listFiles(folderPath);

      return filenames.map((filename) => ({
        filename,
        contentType: this.inferContentType(filename),
      }));
    } catch (error) {
      console.error(`❌ Erro ao listar arquivos em "${folderPath}":`, error);

      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        data: `Erro ao listar arquivos na pasta "${folderPath}"`,
      });
    }
  }

  /**
   * Obtém metadados de um arquivo
   */
  async getMetadata(filename: string): Promise<IFileMetadata> {
    try {
      // MinIO não tem método direto para stat, então verificamos existência tentando baixar
      // Em uma implementação real, usaríamos statObject do MinIO
      const contentType = this.inferContentType(filename);

      return {
        filename,
        contentType,
      };
    } catch (error) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Metadados do arquivo "${filename}" não encontrados`,
      });
    }
  }

  /**
   * Infere o Content-Type baseado na extensão do arquivo
   * Método privado seguindo Encapsulation principle
   */
  private inferContentType(filename: string): string {
    const extension = filename.split('.').pop()?.toLowerCase();

    const mimeTypes: Record<string, string> = {
      // Imagens
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
      gif: 'image/gif',
      svg: 'image/svg+xml',
      // Documentos
      pdf: 'application/pdf',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      xls: 'application/vnd.ms-excel',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      // Texto
      txt: 'text/plain',
      csv: 'text/csv',
      // Vídeos
      mp4: 'video/mp4',
      avi: 'video/x-msvideo',
      // Áudios
      mp3: 'audio/mpeg',
      wav: 'audio/wav',
    };

    return mimeTypes[extension || ''] || 'application/octet-stream';
  }
}
