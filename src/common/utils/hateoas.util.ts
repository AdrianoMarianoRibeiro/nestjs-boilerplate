export interface HateoasLink {
  rel: string;
  href: string;
  method: string;
}

export interface HateoasResponse<T> {
  data: T;
  _links: HateoasLink[];
}

export class HateoasUtil {
  static format<T>(data: T, links: HateoasLink[]): HateoasResponse<T> {
    return {
      data,
      _links: links,
    };
  }

  static formatCollection<T>(
    data: T[],
    links: HateoasLink[],
  ): HateoasResponse<T[]> {
    return {
      data,
      _links: links,
    };
  }
}
