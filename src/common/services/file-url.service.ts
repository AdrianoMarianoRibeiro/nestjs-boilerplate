import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Serviço responsável por gerar URLs públicas para arquivos armazenados
 * Segue Single Responsibility Principle - apenas geração de URLs
 */
@Injectable()
export class FileUrlService {
  private readonly baseUrl: string;
  private readonly apiPrefix: string;

  constructor(private readonly configService: ConfigService) {
    this.baseUrl = this.configService.get<string>(
      'BACKEND_URL_BASE',
      'http://localhost:3335',
    );
    this.apiPrefix = this.configService.get<string>('API_PREFIX', 'api/v1');
  }

  /**
   * Gera URL pública para um arquivo usando o domínio da aplicação
   * @param path Caminho do arquivo no storage (ex: "products/018d39c4-4e24-7f3a.jpg")
   * @returns URL pública completa (ex: "http://localhost:3335/api/v1/files/products/018d39c4-4e24-7f3a.jpg")
   */
  generatePublicUrl(path: string): string {
    // Remove barras iniciais do path para evitar duplicação
    const cleanPath = path.startsWith('/') ? path.slice(1) : path;

    // Monta a URL completa
    return `${this.baseUrl}/${this.apiPrefix}/files/${cleanPath}`;
  }

  /**
   * Gera múltiplas URLs públicas de uma só vez
   * @param paths Array de caminhos de arquivos
   * @returns Array de URLs públicas
   */
  generatePublicUrls(paths: string[]): string[] {
    return paths.map((path: string) => this.generatePublicUrl(path));
  }
}
