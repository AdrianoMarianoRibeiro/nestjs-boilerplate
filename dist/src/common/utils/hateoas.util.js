"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HateoasUtil = void 0;
class HateoasUtil {
    static format(data, links) {
        return {
            data,
            _links: links,
        };
    }
    static formatCollection(data, links) {
        return {
            data,
            _links: links,
        };
    }
}
exports.HateoasUtil = HateoasUtil;
//# sourceMappingURL=hateoas.util.js.map