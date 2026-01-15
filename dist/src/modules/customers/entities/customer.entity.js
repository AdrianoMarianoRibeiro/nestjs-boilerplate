"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomerEntity = void 0;
const base_entity_1 = require("../../../common/entities/base.entity");
const sale_entity_1 = require("../../sales/entities/sale.entity");
class CustomerEntity extends base_entity_1.BaseEntity {
    name;
    phone;
    cpf;
    address;
    sales;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
        if (partial.sales) {
            this.sales = partial.sales.map((customerSale) => new sale_entity_1.SaleEntity(customerSale));
        }
    }
}
exports.CustomerEntity = CustomerEntity;
//# sourceMappingURL=customer.entity.js.map