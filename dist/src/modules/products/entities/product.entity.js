"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductEntity = void 0;
const base_entity_1 = require("../../../common/entities/base.entity");
const category_entity_1 = require("../../categories/entities/category.entity");
const file_product_entity_1 = require("./file-product.entity");
class ProductEntity extends base_entity_1.BaseEntity {
    name;
    salePrice;
    costPrice;
    status;
    category;
    stockQuantity;
    internalCode;
    barcode;
    files;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
        this.internalCode = partial.internalCode ?? undefined;
        this.barcode = partial.barcode ?? undefined;
        if (partial.category) {
            this.category = new category_entity_1.CategoryEntity(partial.category);
        }
        if (partial.files) {
            this.files = partial.files.map((productFile) => new file_product_entity_1.FileProductEntity(productFile));
        }
    }
}
exports.ProductEntity = ProductEntity;
//# sourceMappingURL=product.entity.js.map