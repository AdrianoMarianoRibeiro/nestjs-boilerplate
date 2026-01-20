import {
  IPagination,
  IPaginationMeta,
} from '../interfaces/pagination.interface';
import { HateoasLink, HateoasUtil } from '../utils/hateoas.util';

/**
 * PaginationMapper
 *
 * Classe responsável por mapear dados paginados seguindo o padrão IPagination.
 * Implementa os princípios SOLID e Clean Architecture, separando a lógica de
 * mapeamento da lógica de negócio.
 *
 * @see IPagination
 * @see IPaginationMeta
 * @see HateoasUtil
 */
export class PaginationMapper {
  /**
   * Mapeia dados paginados para o formato IPagination
   *
   * @param items - Array de items a serem retornados
   * @param meta - Metadados da paginação
   * @param links - Links HATEOAS para navegação
   * @returns Objeto formatado seguindo o padrão IPagination
   *
   * @example
   * ```typescript
   * const result = PaginationMapper.toPagination(
   *   users,
   *   {
   *     total: 100,
   *     page: 1,
   *     limit: 10,
   *     totalPages: 10,
   *     hasNextPage: true,
   *     hasPreviousPage: false
   *   },
   *   [
   *     { rel: 'self', href: '/users?page=1&limit=10', method: 'GET' },
   *     { rel: 'next', href: '/users?page=2&limit=10', method: 'GET' },
   *     { rel: 'create', href: '/users', method: 'POST' }
   *   ],
   *   200,
   *   'Usuários listados com sucesso'
   * );
   * ```
   */
  static toPagination<T>(
    items: T[],
    meta: IPaginationMeta,
    links: HateoasLink[],
  ): IPagination<T> {
    return HateoasUtil.formatPaginated(items, meta, links);
  }

  /**
   * Calcula os metadados de paginação baseado no total de items e parâmetros de paginação
   *
   * @param total - Total de items disponíveis
   * @param page - Página atual
   * @param limit - Limite de items por página
   * @returns Objeto com os metadados de paginação
   *
   * @example
   * ```typescript
   * const meta = PaginationMapper.calculateMeta(100, 1, 10);
   * // Retorna:
   * // {
   * //   total: 100,
   * //   page: 1,
   * //   limit: 10,
   * //   totalPages: 10,
   * //   hasNextPage: true,
   * //   hasPreviousPage: false
   * // }
   * ```
   */
  static calculateMeta(
    total: number,
    page: number,
    limit: number,
  ): IPaginationMeta {
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;

    return {
      total,
      page,
      limit,
      totalPages,
      hasNextPage,
      hasPreviousPage,
    };
  }

  /**
   * Gera links HATEOAS padrão para paginação
   *
   * @param baseUrl - URL base do recurso (ex: '/users')
   * @param page - Página atual
   * @param limit - Limite de items por página
   * @param hasNextPage - Se existe próxima página
   * @param hasPreviousPage - Se existe página anterior
   * @param additionalLinks - Links adicionais opcionais
   * @returns Array de links HATEOAS
   *
   * @example
   * ```typescript
   * const links = PaginationMapper.generatePaginationLinks(
   *   '/users',
   *   2,
   *   10,
   *   true,
   *   true,
   *   [{ rel: 'create', href: '/users', method: 'POST', description: 'Criar novo usuário' }]
   * );
   * ```
   */
  static generatePaginationLinks(
    baseUrl: string,
    page: number,
    limit: number,
    hasNextPage: boolean,
    hasPreviousPage: boolean,
    additionalLinks: HateoasLink[] = [],
  ): HateoasLink[] {
    const links: HateoasLink[] = [
      {
        rel: 'self',
        href: `${baseUrl}?page=${page}&limit=${limit}`,
        method: 'GET',
        description: 'Página atual',
      },
    ];

    if (hasNextPage) {
      links.push({
        rel: 'next',
        href: `${baseUrl}?page=${page + 1}&limit=${limit}`,
        method: 'GET',
        description: 'Próxima página',
      });
    }

    if (hasPreviousPage) {
      links.push({
        rel: 'previous',
        href: `${baseUrl}?page=${page - 1}&limit=${limit}`,
        method: 'GET',
        description: 'Página anterior',
      });
    }

    links.push({
      rel: 'first',
      href: `${baseUrl}?page=1&limit=${limit}`,
      method: 'GET',
      description: 'Primeira página',
    });

    return [...links, ...additionalLinks];
  }
}
