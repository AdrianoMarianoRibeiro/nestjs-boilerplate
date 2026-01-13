"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SaleEntity = exports.SalePaymentEntity = exports.SaleItemEntity = void 0;
const base_entity_1 = require("../../../common/entities/base.entity");
class SaleItemEntity extends base_entity_1.BaseEntity {
    saleId;
    productId;
    quantity;
    price;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
    }
}
exports.SaleItemEntity = SaleItemEntity;
class SalePaymentEntity extends base_entity_1.BaseEntity {
    saleId;
    method;
    amount;
    installments;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
    }
}
exports.SalePaymentEntity = SalePaymentEntity;
class SaleEntity extends base_entity_1.BaseEntity {
    customerId;
    userId;
    cashierSessionId;
    totalValue;
    status;
    items;
    payments;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
    }
}
exports.SaleEntity = SaleEntity;
//# sourceMappingURL=sale.entity.js.map