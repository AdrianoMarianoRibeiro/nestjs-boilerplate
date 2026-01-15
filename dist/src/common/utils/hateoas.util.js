"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HateoasUtil = void 0;
class HateoasUtil {
    static format(data, links) {
        const formattedLinks = links.reduce((acc, link) => {
            const { rel, ...rest } = link;
            acc[rel] = {
                type: rest.type || rest.method,
                href: rest.href,
                description: rest.description,
            };
            return acc;
        }, {});
        return {
            ...data,
            _links: formattedLinks,
        };
    }
    static formatCollection(data, links) {
        const formattedLinks = links.reduce((acc, link) => {
            const { rel, ...rest } = link;
            acc[rel] = {
                type: rest.type || rest.method,
                href: rest.href,
                description: rest.description,
            };
            return acc;
        }, {});
        return {
            items: data,
            _links: formattedLinks,
        };
    }
}
exports.HateoasUtil = HateoasUtil;
//# sourceMappingURL=hateoas.util.js.map