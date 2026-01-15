"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LicenseEntity = void 0;
const base_entity_1 = require("../../../common/entities/base.entity");
const user_entity_1 = require("../../users/entities/user.entity");
class LicenseEntity extends base_entity_1.BaseEntity {
    key;
    validityInDays;
    expiresAt;
    user;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
        if (partial.user) {
            this.user = new user_entity_1.UserEntity(partial.user);
        }
    }
}
exports.LicenseEntity = LicenseEntity;
//# sourceMappingURL=license.entity.js.map