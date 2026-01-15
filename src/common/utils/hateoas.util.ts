export interface HateoasLink {
  rel: string;
  href: string;
  method?: string;
  type?: string;
  description?: string;
}

export class HateoasUtil {
  static format<T>(data: T, links: HateoasLink[]) {
    const formattedLinks = links.reduce(
      (acc, link) => {
        const { rel, ...rest } = link;
        acc[rel] = {
          type: rest.type || rest.method,
          href: rest.href,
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
          href: rest.href,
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
}
