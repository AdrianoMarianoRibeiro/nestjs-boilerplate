"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomerEntity = void 0;
const base_entity_1 = require("../../../common/entities/base.entity");
class CustomerEntity extends base_entity_1.BaseEntity {
    name;
    phone;
    cpf;
    address;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
    }
}
exports.CustomerEntity = CustomerEntity;
//# sourceMappingURL=customer.entity.js.map