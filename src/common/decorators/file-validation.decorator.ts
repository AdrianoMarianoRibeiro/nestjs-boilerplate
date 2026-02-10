import { applyDecorators } from '@nestjs/common';
import { ApiConsumes } from '@nestjs/swagger';
import type { IFileUploadOptions } from '../interfaces/storage.interface';

/**
 * Decorator para validação de upload de arquivos
 * Aplica automaticamente as configurações necessárias para multipart/form-data
 *
 * @param options - Opções de validação de arquivo
 * @returns Decorator composto para validação de uploads
 *
 * @example
 * ```typescript
 * @FileUploadValidation(PRODUCT_IMAGE_VALIDATION)
 * @Post()
 * async create(@Req() request: FastifyRequest) {
 *   // Lógica do controller
 * }
 * ```
 */
export function FileUploadValidation(options: IFileUploadOptions) {
  return applyDecorators(ApiConsumes('multipart/form-data'));
}

/**
 * Validator customizado para arquivos seguindo padrão NestJS
 * Implementa interface FileValidator para consistência com framework
 */
export abstract class CustomFileValidator<
  TValidationOptions = Record<string, any>,
> {
  constructor(protected readonly validationOptions: TValidationOptions) {}

  /**
   * Indica se este arquivo deve ser considerado válido, de acordo com as opções passadas no construtor.
   * @param file - Arquivo da requisição
   * @returns Boolean indicando se o arquivo é válido
   */
  abstract isValid(file?: any): boolean | Promise<boolean>;

  /**
   * Constrói uma mensagem de erro caso a validação falhe.
   * @param file - Arquivo da requisição
   * @returns Mensagem de erro personalizada
   */
  abstract buildErrorMessage(file: any): string;
}

/**
 * Validador de tipo MIME customizado seguindo padrões NestJS
 */
export class CustomFileTypeValidator extends CustomFileValidator<{
  allowedMimeTypes: string[];
}> {
  isValid(file?: { mimetype: string }): boolean {
    if (!file) return false;
    return this.validationOptions.allowedMimeTypes.includes(file.mimetype);
  }

  buildErrorMessage(file: { mimetype: string }): string {
    return `Tipo de arquivo não permitido: ${file.mimetype}. Tipos aceitos: ${this.validationOptions.allowedMimeTypes.join(', ')}`;
  }
}

/**
 * Validador de tamanho customizado seguindo padrões NestJS
 */
export class CustomFileSizeValidator extends CustomFileValidator<{
  maxSizeInBytes: number;
}> {
  isValid(file?: { size: number }): boolean {
    if (!file) return false;
    return file.size <= this.validationOptions.maxSizeInBytes;
  }

  buildErrorMessage(file: { size: number }): string {
    const maxSizeMB = Math.round(
      this.validationOptions.maxSizeInBytes / 1024 / 1024,
    );
    const fileSizeMB = Math.round(file.size / 1024 / 1024);
    return `Arquivo muito grande: ${fileSizeMB}MB. Tamanho máximo: ${maxSizeMB}MB`;
  }
}

/**
 * Validador de quantidade de arquivos customizado
 */
export class CustomFileCountValidator extends CustomFileValidator<{
  maxFiles: number;
}> {
  isValid(files?: any[]): boolean {
    if (!files) return true; // Arquivos opcionais
    return files.length <= this.validationOptions.maxFiles;
  }

  buildErrorMessage(files: any[]): string {
    return `Muitos arquivos: ${files.length}. Máximo permitido: ${this.validationOptions.maxFiles}`;
  }
}
