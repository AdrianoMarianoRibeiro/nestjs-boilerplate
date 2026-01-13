"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StockMovementEntity = void 0;
const base_entity_1 = require("../../../common/entities/base.entity");
class StockMovementEntity extends base_entity_1.BaseEntity {
    productId;
    type;
    quantity;
    reason;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
    }
}
exports.StockMovementEntity = StockMovementEntity;
//# sourceMappingURL=stock-movement.entity.js.map