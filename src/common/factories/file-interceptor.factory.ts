import { FilesInterceptor, MemoryStorage } from '@blazity/nest-file-fastify';
import type { IFileUploadOptions } from '../interfaces/storage.interface';

/**
 * Factory para criação de interceptors de arquivo
 * Segue Factory Pattern e DRY Principle
 * Centraliza a configuração de interceptors de upload
 *
 * Responsabilidades:
 * - Criar interceptors configurados corretamente
 * - Aplicar opções de validação de forma consistente
 * - Facilitar manutenção e reutilização
 */
export class FileInterceptorFactory {
  /**
   * Cria um FilesInterceptor configurado para upload de múltiplos arquivos
   *
   * @param fieldName Nome do campo no formulário (ex: 'images')
   * @param options Opções de upload incluindo validações
   * @returns Interceptor configurado
   *
   * @example
   * ```typescript
   * @UseInterceptors(
   *   FileInterceptorFactory.createFilesInterceptor(
   *     'images',
   *     PRODUCT_IMAGE_VALIDATION
   *   )
   * )
   * async create(@UploadedFiles() images: MemoryStorageFile[]) {
   *   // ...
   * }
   * ```
   */
  static createFilesInterceptor(
    fieldName: string,
    options: IFileUploadOptions,
  ) {
    return FilesInterceptor(fieldName, options.validationOptions.maxFiles, {
      storage: new MemoryStorage(),
      limits: {
        fileSize: options.validationOptions.maxSizeInBytes,
        files: options.validationOptions.maxFiles,
      },
    });
  }

  /**
   * Cria configuração de interceptor com opções customizadas
   *
   * @param fieldName Nome do campo no formulário
   * @param maxFiles Número máximo de arquivos
   * @param maxSizeInBytes Tamanho máximo por arquivo em bytes
   * @returns Interceptor configurado
   *
   * @example
   * ```typescript
   * @UseInterceptors(
   *   FileInterceptorFactory.createCustomFilesInterceptor(
   *     'documents',
   *     5,
   *     10 * 1024 * 1024 // 10MB
   *   )
   * )
   * ```
   */
  static createCustomFilesInterceptor(
    fieldName: string,
    maxFiles: number,
    maxSizeInBytes: number,
  ) {
    return FilesInterceptor(fieldName, maxFiles, {
      storage: new MemoryStorage(),
      limits: {
        fileSize: maxSizeInBytes,
        files: maxFiles,
      },
    });
  }
}
