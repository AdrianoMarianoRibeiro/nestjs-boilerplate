import {
  IPagination,
  IPaginationMeta,
} from '../interfaces/pagination.interface';

export interface HateoasLink {
  rel: string;
  href: string;
  method?: string;
  type?: string;
  description?: string;
}

export class HateoasUtil {
  static apiPrefix = process.env.API_PREFIX || 'api/v1';
  static baseUrl = process.env.BACKEND_URL_BASE || 'http://localhost:3335';

  static format<T>(data: T, links: HateoasLink[]) {
    const formattedLinks = links.reduce(
      (acc, link) => {
        const { rel, ...rest } = link;
        acc[rel] = {
          type: rest.type || rest.method,
          href: `${this.baseUrl}/${this.apiPrefix}${rest.href}`,
          description: rest.description,
        };
        return acc;
      },
      {} as Record<string, unknown>,
    );

    return {
      ...(data as Record<string, unknown>),
      _links: formattedLinks,
    };
  }

  static formatCollection<T>(data: T[], links: HateoasLink[]) {
    const formattedLinks = links.reduce(
      (acc, link) => {
        const { rel, ...rest } = link;
        acc[rel] = {
          type: rest.type || rest.method,
          href: `${this.baseUrl}/${this.apiPrefix}${rest.href}`,
          description: rest.description,
        };
        return acc;
      },
      {} as Record<string, unknown>,
    );

    return {
      items: data,
      _links: formattedLinks,
    };
  }

  static formatPaginated<T>(
    items: T[],
    meta: IPaginationMeta,
    links: HateoasLink[],
  ): IPagination<T> {
    const formattedLinks = links.reduce(
      (acc, link) => {
        const { rel, ...rest } = link;
        acc[rel] = {
          type: rest.type || rest.method,
          href: `${this.baseUrl}/${this.apiPrefix}${rest.href}`,
          description: rest.description,
        };
        return acc;
      },
      {} as Record<string, unknown>,
    );

    return {
      items,
      meta,
      _links: formattedLinks,
    };
  }
}
