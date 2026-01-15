"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CashierSessionEntity = void 0;
const base_entity_1 = require("../../../common/entities/base.entity");
const user_entity_1 = require("../../users/entities/user.entity");
class CashierSessionEntity extends base_entity_1.BaseEntity {
    user;
    openingBalance;
    closingBalance;
    status;
    openedAt;
    closedAt;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
        if (partial.user) {
            this.user = new user_entity_1.UserEntity(partial.user);
        }
    }
}
exports.CashierSessionEntity = CashierSessionEntity;
//# sourceMappingURL=cashier-session.entity.js.map