"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoryEntity = void 0;
const base_entity_1 = require("../../../common/entities/base.entity");
class CategoryEntity extends base_entity_1.BaseEntity {
    name;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
    }
}
exports.CategoryEntity = CategoryEntity;
//# sourceMappingURL=category.entity.js.map