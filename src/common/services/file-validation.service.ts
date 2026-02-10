import { Injectable, HttpStatus } from '@nestjs/common';
import { CustomException } from '../exceptions/custom.exception';
import type { MemoryStorageFile } from '@blazity/nest-file-fastify';

/**
 * Service responsável pela validação de arquivos
 * Segue Single Responsibility Principle - apenas validação de arquivos
 * Segue Open/Closed Principle - extensível para novos tipos de validação
 */
@Injectable()
export class FileValidationService {
  /**
   * Valida se os arquivos atendem aos requisitos de tipo MIME
   *
   * @param files Array de arquivos para validar
   * @param allowedMimeTypes Array de MIME types permitidos
   * @param errorMessage Mensagem de erro personalizada
   * @throws CustomException se arquivos inválidos forem encontrados
   */
  validateMimeTypes(
    files: MemoryStorageFile[],
    allowedMimeTypes: string[],
    errorMessage: string,
  ): void {
    if (!files || files.length === 0) {
      return;
    }

    const invalidFiles = files.filter(
      (file) => !allowedMimeTypes.includes(file.mimetype),
    );

    if (invalidFiles.length > 0) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: errorMessage,
      });
    }
  }

  /**
   * Valida se o tamanho dos arquivos está dentro do limite
   *
   * @param files Array de arquivos para validar
   * @param maxSizeInBytes Tamanho máximo permitido em bytes
   * @param errorMessage Mensagem de erro personalizada
   * @throws CustomException se arquivos muito grandes forem encontrados
   */
  validateFileSize(
    files: MemoryStorageFile[],
    maxSizeInBytes: number,
    errorMessage: string,
  ): void {
    if (!files || files.length === 0) {
      return;
    }

    const oversizedFiles = files.filter((file) => file.size > maxSizeInBytes);

    if (oversizedFiles.length > 0) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: errorMessage,
      });
    }
  }

  /**
   * Valida se o número de arquivos está dentro do limite
   *
   * @param files Array de arquivos para validar
   * @param maxFiles Número máximo de arquivos permitidos
   * @param errorMessage Mensagem de erro personalizada
   * @throws CustomException se houver muitos arquivos
   */
  validateFileCount(
    files: MemoryStorageFile[],
    maxFiles: number,
    errorMessage: string,
  ): void {
    if (!files) {
      return;
    }

    if (files.length > maxFiles) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: errorMessage,
      });
    }
  }

  /**
   * Valida se pelo menos um arquivo foi fornecido
   *
   * @param files Array de arquivos para validar
   * @param errorMessage Mensagem de erro personalizada
   * @throws CustomException se nenhum arquivo for fornecido
   */
  validateRequiredFiles(
    files: MemoryStorageFile[],
    errorMessage: string,
  ): void {
    if (!files || files.length === 0) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: errorMessage,
      });
    }
  }

  /**
   * Validação completa de arquivos de imagens de produtos
   * Método de conveniência que aplica todas as validações necessárias
   *
   * @param files Array de arquivos para validar
   * @param allowedMimeTypes Array de MIME types permitidos
   * @param maxSizeInBytes Tamanho máximo permitido em bytes
   * @param maxFiles Número máximo de arquivos permitidos
   * @param required Se pelo menos um arquivo é obrigatório
   */
  validateProductImages(
    files: MemoryStorageFile[],
    allowedMimeTypes: string[],
    maxSizeInBytes: number,
    maxFiles: number,
    required = false,
  ): void {
    // Se obrigatório, validar presença de arquivos
    if (required) {
      this.validateRequiredFiles(
        files,
        'Pelo menos uma imagem deve ser fornecida',
      );
    }

    // Se não houver arquivos e não for obrigatório, não validar
    if (!files || files.length === 0) {
      return;
    }

    // Validar número de arquivos
    this.validateFileCount(
      files,
      maxFiles,
      `Máximo de ${maxFiles} imagens permitidas por produto`,
    );

    // Validar tipos MIME
    this.validateMimeTypes(
      files,
      allowedMimeTypes,
      'Apenas imagens nos formatos JPEG, JPG, PNG e WEBP são permitidas',
    );

    // Validar tamanho
    this.validateFileSize(
      files,
      maxSizeInBytes,
      `Imagem muito grande. Tamanho máximo: ${this.formatBytes(maxSizeInBytes)}`,
    );
  }

  /**
   * Formata bytes em formato legível (KB, MB)
   *
   * @param bytes Número de bytes
   * @returns String formatada (ex: "5 MB")
   */
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i)) + ' ' + sizes[i];
  }
}
