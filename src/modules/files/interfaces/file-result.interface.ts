import type { Readable } from 'node:stream';
import type { IFileMetadata } from './file-metadata.interface';

/**
 * Interface para resultado de busca de arquivo
 * Segue Dependency Inversion Principle (DIP) - abstração sobre implementação
 */
export interface IFileResult {
  /**
   * Stream do arquivo para download
   */
  stream: Readable | NodeJS.ReadableStream;

  /**
   * Metadados do arquivo
   */
  metadata: IFileMetadata;
}
