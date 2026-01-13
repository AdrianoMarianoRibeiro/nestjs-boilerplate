"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CashierSessionEntity = void 0;
const base_entity_1 = require("../../../common/entities/base.entity");
class CashierSessionEntity extends base_entity_1.BaseEntity {
    userId;
    openingBalance;
    closingBalance;
    status;
    openedAt;
    closedAt;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
    }
}
exports.CashierSessionEntity = CashierSessionEntity;
//# sourceMappingURL=cashier-session.entity.js.map