"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserEntity = void 0;
const base_entity_1 = require("../../../common/entities/base.entity");
const role_entity_1 = require("./role.entity");
class UserEntity extends base_entity_1.BaseEntity {
    name;
    login;
    password;
    roles;
    constructor(partial) {
        super(partial);
        Object.assign(this, partial);
        if (partial.roles) {
            this.roles = partial.roles.map((userRole) => {
                if (userRole.role) {
                    return new role_entity_1.RoleEntity(userRole.role);
                }
                return new role_entity_1.RoleEntity(userRole);
            });
        }
    }
}
exports.UserEntity = UserEntity;
//# sourceMappingURL=user.entity.js.map