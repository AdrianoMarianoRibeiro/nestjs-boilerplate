"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SaleEntity = exports.SalePaymentEntity = exports.SaleItemEntity = void 0;
const base_entity_1 = require("../../../common/entities/base.entity");
const customer_entity_1 = require("../../customers/entities/customer.entity");
const user_entity_1 = require("../../users/entities/user.entity");
const cashier_session_entity_1 = require("../../cashier/entities/cashier-session.entity");
const product_entity_1 = require("../../products/entities/product.entity");
class SaleItemEntity extends base_entity_1.BaseEntity {
    sale;
    product;
    quantity;
    price;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
        if (partial.sale) {
            this.sale = new SaleEntity(partial.sale);
        }
        if (partial.product) {
            this.product = new product_entity_1.ProductEntity(partial.product);
        }
    }
}
exports.SaleItemEntity = SaleItemEntity;
class SalePaymentEntity extends base_entity_1.BaseEntity {
    sale;
    method;
    amount;
    installments;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
        if (partial.sale) {
            this.sale = new SaleEntity(partial.sale);
        }
    }
}
exports.SalePaymentEntity = SalePaymentEntity;
class SaleEntity extends base_entity_1.BaseEntity {
    customer;
    user;
    cashierSession;
    totalValue;
    status;
    items;
    payments;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
        if (partial.customer) {
            this.customer = new customer_entity_1.CustomerEntity(partial.customer);
        }
        if (partial.user) {
            this.user = new user_entity_1.UserEntity(partial.user);
        }
        if (partial.cashierSession) {
            this.cashierSession = new cashier_session_entity_1.CashierSessionEntity(partial.cashierSession);
        }
        if (partial.items) {
            this.items = partial.items.map((saleItem) => new SaleItemEntity(saleItem));
        }
        if (partial.payments) {
            this.payments = partial.payments.map((salePayment) => new SalePaymentEntity(salePayment));
        }
    }
}
exports.SaleEntity = SaleEntity;
//# sourceMappingURL=sale.entity.js.map