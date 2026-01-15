export interface HateoasLink {
    rel: string;
    href: string;
    method?: string;
    type?: string;
    description?: string;
}
export declare class HateoasUtil {
    static format<T>(data: T, links: HateoasLink[]): {
        _links: Record<string, unknown>;
    };
    static formatCollection<T>(data: T[], links: HateoasLink[]): {
        items: T[];
        _links: Record<string, unknown>;
    };
}
