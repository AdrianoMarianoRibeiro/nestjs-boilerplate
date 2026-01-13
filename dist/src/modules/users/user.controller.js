"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const common_1 = require("@nestjs/common");
const create_user_use_case_1 = require("./use-cases/create-user.use-case");
const find_all_users_use_case_1 = require("./use-cases/find-all-users.use-case");
const find_user_by_id_use_case_1 = require("./use-cases/find-user-by-id.use-case");
const update_user_use_case_1 = require("./use-cases/update-user.use-case");
const delete_user_use_case_1 = require("./use-cases/delete-user.use-case");
const create_user_dto_1 = require("./dto/create-user.dto");
const update_user_dto_1 = require("./dto/update-user.dto");
const hateoas_util_1 = require("../../common/utils/hateoas.util");
let UserController = class UserController {
    createUserUseCase;
    findAllUsersUseCase;
    findUserByUuidUseCase;
    updateUserUseCase;
    deleteUserUseCase;
    constructor(createUserUseCase, findAllUsersUseCase, findUserByUuidUseCase, updateUserUseCase, deleteUserUseCase) {
        this.createUserUseCase = createUserUseCase;
        this.findAllUsersUseCase = findAllUsersUseCase;
        this.findUserByUuidUseCase = findUserByUuidUseCase;
        this.updateUserUseCase = updateUserUseCase;
        this.deleteUserUseCase = deleteUserUseCase;
    }
    async create(createUserDto) {
        const user = await this.createUserUseCase.execute(createUserDto);
        return hateoas_util_1.HateoasUtil.format(user, [
            { rel: 'self', href: `/users/${user.uuid}`, method: 'GET' },
            { rel: 'update', href: `/users/${user.uuid}`, method: 'PUT' },
            { rel: 'delete', href: `/users/${user.uuid}`, method: 'DELETE' },
        ]);
    }
    async findAll() {
        const users = await this.findAllUsersUseCase.execute();
        return hateoas_util_1.HateoasUtil.formatCollection(users, [
            { rel: 'self', href: '/users', method: 'GET' },
            { rel: 'create', href: '/users', method: 'POST' },
        ]);
    }
    async findOne(uuid) {
        const user = await this.findUserByUuidUseCase.execute(uuid);
        return hateoas_util_1.HateoasUtil.format(user, [
            { rel: 'self', href: `/users/${user.uuid}`, method: 'GET' },
            { rel: 'update', href: `/users/${user.uuid}`, method: 'PUT' },
            { rel: 'delete', href: `/users/${user.uuid}`, method: 'DELETE' },
        ]);
    }
    async update(uuid, updateUserDto) {
        const user = await this.updateUserUseCase.execute(uuid, updateUserDto);
        return hateoas_util_1.HateoasUtil.format(user, [
            { rel: 'self', href: `/users/${user.uuid}`, method: 'GET' },
            { rel: 'update', href: `/users/${user.uuid}`, method: 'PUT' },
            { rel: 'delete', href: `/users/${user.uuid}`, method: 'DELETE' },
        ]);
    }
    async remove(uuid) {
        return this.deleteUserUseCase.execute(uuid);
    }
};
exports.UserController = UserController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_user_dto_1.CreateUserDto]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], UserController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':uuid'),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':uuid'),
    __param(0, (0, common_1.Param)('uuid')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_user_dto_1.UpdateUserDto]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':uuid'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UserController.prototype, "remove", null);
exports.UserController = UserController = __decorate([
    (0, common_1.Controller)('users'),
    __metadata("design:paramtypes", [create_user_use_case_1.CreateUserUseCase,
        find_all_users_use_case_1.FindAllUsersUseCase,
        find_user_by_id_use_case_1.FindUserByUuidUseCase,
        update_user_use_case_1.UpdateUserUseCase,
        delete_user_use_case_1.DeleteUserUseCase])
], UserController);
//# sourceMappingURL=user.controller.js.map