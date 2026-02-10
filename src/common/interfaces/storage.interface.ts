import type { MemoryStorageFile } from '@blazity/nest-file-fastify';

/**
 * Union type para suportar arquivos do @blazity/nest-file-fastify
 * Usando MemoryStorageFile que tem buffer para nosso uso com MinIO
 */
export type UploadedFile = MemoryStorageFile;

/**
 * Interface para informações de arquivo armazenado
 */
export interface IStoredFile {
  filename: string;
  path: string;
  url: string;
  size: number;
  mimetype: string;
}

/**
 * Interface para opções de validação de arquivos
 */
export interface IFileValidationOptions {
  allowedMimeTypes: string[];
  maxSizeInBytes: number;
  maxFiles: number;
}

/**
 * Interface para opções de upload de arquivos
 */
export interface IFileUploadOptions {
  folderPrefix: string;
  validationOptions: IFileValidationOptions;
}

/**
 * Interface para serviços de armazenamento (Storage)
 * Implementa Dependency Inversion Principle (SOLID)
 * Permite trocar implementação (FileSystem, MinIO, S3, etc.) sem alterar dependentes
 */
export interface IStorageService {
  /**
   * Salva arquivos genéricos com opções de validação
   * @param files Array de arquivos MultipartFile
   * @param options Opções de upload incluindo validação e pasta de destino
   * @returns Promise com array de arquivos armazenados
   */
  saveFiles(
    files: UploadedFile[],
    options: IFileUploadOptions,
  ): Promise<IStoredFile[]>;

  /**
   * Obtém URL pública de um arquivo
   * @param filename Nome do arquivo
   * @returns Promise com URL do arquivo
   */
  getFileUrl(filename: string): Promise<string>;

  /**
   * Obtém stream de download de um arquivo
   * @param filename Nome do arquivo
   * @returns Promise com stream do arquivo
   */
  downloadFile(filename: string): Promise<NodeJS.ReadableStream>;

  /**
   * Deleta um arquivo
   * @param filename Nome do arquivo
   * @returns Promise void
   */
  deleteFile(filename: string): Promise<void>;

  /**
   * Deleta múltiplos arquivos
   * @param filenames Array de nomes de arquivos
   * @returns Promise void
   */
  deleteFiles(filenames: string[]): Promise<void>;

  /**
   * Lista arquivos em uma pasta específica
   * @param folderPrefix Prefixo da pasta (ex: 'products/')
   * @returns Promise com array de nomes de arquivos
   */
  listFiles(folderPrefix: string): Promise<string[]>;
}
