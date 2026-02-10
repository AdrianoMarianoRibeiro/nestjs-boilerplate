import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import type { MemoryStorageFile } from '@blazity/nest-file-fastify';

/**
 * Interceptor para logging de uploads de arquivos
 * Útil para debugging de problemas com multipart/form-data
 *
 * Responsabilidades:
 * - Logar informações sobre arquivos recebidos
 * - Logar campos do body
 * - Auxiliar no troubleshooting de problemas de upload
 */
@Injectable()
export class FileUploadLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(FileUploadLoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const method = request.method;
    const url = request.url;

    // Log de início da requisição
    this.logger.log(
      `📤 [${method}] ${url} - Iniciando processamento de upload`,
    );

    // Log do body (campos não-arquivo)
    if (request.body && Object.keys(request.body).length > 0) {
      this.logger.debug(`📝 Body fields:`, {
        fields: Object.keys(request.body),
        data: request.body,
      });
    }

    // Log dos arquivos se existirem
    const files = this.extractFiles(request);
    if (files.length > 0) {
      this.logger.log(`📎 Arquivos recebidos: ${files.length}`);
      files.forEach((file: MemoryStorageFile, index: number) => {
        this.logger.debug(`   ${index + 1}. Campo: ${file.fieldname}`, {
          mimetype: file.mimetype,
          size: `${(file.size / 1024).toFixed(2)} KB`,
          encoding: file.encoding,
        });
      });
    } else {
      this.logger.warn(`⚠️  Nenhum arquivo recebido no request`);
    }

    // Log de headers importantes
    this.logger.debug(`📋 Content-Type: ${request.headers['content-type']}`);

    return next.handle().pipe(
      tap({
        next: () => {
          this.logger.log(
            `✅ [${method}] ${url} - Upload processado com sucesso`,
          );
        },
        error: (error) => {
          this.logger.error(
            `❌ [${method}] ${url} - Erro ao processar upload:`,
            error.message,
          );
        },
      }),
    );
  }

  /**
   * Extrai arquivos do request
   * Suporta diferentes estruturas de request
   */
  private extractFiles(request: any): MemoryStorageFile[] {
    // Caso 1: files diretamente no request
    if (request.files && Array.isArray(request.files)) {
      return request.files;
    }

    // Caso 2: file único no request
    if (request.file) {
      return [request.file];
    }

    // Caso 3: files em um objeto com fieldnames
    if (request.files && typeof request.files === 'object') {
      const allFiles: MemoryStorageFile[] = [];
      Object.values(request.files).forEach((fileOrFiles: any) => {
        if (Array.isArray(fileOrFiles)) {
          allFiles.push(...fileOrFiles);
        } else {
          allFiles.push(fileOrFiles);
        }
      });
      return allFiles;
    }

    return [];
  }
}
