"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StockMovementEntity = void 0;
const base_entity_1 = require("../../../common/entities/base.entity");
const product_entity_1 = require("../../products/entities/product.entity");
class StockMovementEntity extends base_entity_1.BaseEntity {
    product;
    type;
    quantity;
    reason;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
        if (partial.product) {
            this.product = new product_entity_1.ProductEntity(partial.product);
        }
    }
}
exports.StockMovementEntity = StockMovementEntity;
//# sourceMappingURL=stock-movement.entity.js.map