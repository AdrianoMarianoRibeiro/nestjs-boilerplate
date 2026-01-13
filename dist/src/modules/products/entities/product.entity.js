"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductEntity = void 0;
const base_entity_1 = require("../../../common/entities/base.entity");
class ProductEntity extends base_entity_1.BaseEntity {
    name;
    salePrice;
    costPrice;
    status;
    categoryId;
    stockQuantity;
    internalCode;
    barcode;
    files;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
    }
}
exports.ProductEntity = ProductEntity;
//# sourceMappingURL=product.entity.js.map