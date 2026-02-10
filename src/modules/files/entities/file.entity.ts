import type { Readable } from 'node:stream';

/**
 * Entidade de domínio para File
 * Segue Domain-Driven Design (DDD) - representa o conceito de arquivo no domínio
 * Segue Single Responsibility Principle (SRP) - apenas representação de dados
 */
export class FileEntity {
  /**
   * Nome/path completo do arquivo no storage
   */
  readonly filename: string;

  /**
   * URL pública para acesso ao arquivo
   */
  readonly publicUrl: string;

  /**
   * Tipo MIME do arquivo
   */
  readonly contentType: string;

  /**
   * Tamanho do arquivo em bytes
   */
  readonly size?: number;

  /**
   * Data de última modificação
   */
  readonly lastModified?: Date;

  /**
   * Stream do arquivo (opcional, apenas quando necessário fazer download)
   */
  readonly stream?: Readable | NodeJS.ReadableStream;

  constructor(partial: Partial<FileEntity>) {
    Object.assign(this, partial);
  }
}
