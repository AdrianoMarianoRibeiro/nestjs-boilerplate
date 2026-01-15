"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoryEntity = void 0;
const base_entity_1 = require("../../../common/entities/base.entity");
const product_entity_1 = require("../../products/entities/product.entity");
class CategoryEntity extends base_entity_1.BaseEntity {
    name;
    products;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
        if (partial.products) {
            this.products = partial.products.map((categoryProduct) => new product_entity_1.ProductEntity(categoryProduct));
        }
    }
}
exports.CategoryEntity = CategoryEntity;
//# sourceMappingURL=category.entity.js.map