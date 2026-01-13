"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LicenseEntity = void 0;
const base_entity_1 = require("../../../common/entities/base.entity");
class LicenseEntity extends base_entity_1.BaseEntity {
    key;
    validityInDays;
    expiresAt;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
    }
}
exports.LicenseEntity = LicenseEntity;
//# sourceMappingURL=license.entity.js.map