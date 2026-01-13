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
exports.CustomerController = void 0;
const common_1 = require("@nestjs/common");
const create_customer_use_case_1 = require("./use-cases/create-customer.use-case");
const find_all_customers_use_case_1 = require("./use-cases/find-all-customers.use-case");
const find_customer_by_id_use_case_1 = require("./use-cases/find-customer-by-id.use-case");
const update_customer_use_case_1 = require("./use-cases/update-customer.use-case");
const delete_customer_use_case_1 = require("./use-cases/delete-customer.use-case");
const create_customer_dto_1 = require("./dto/create-customer.dto");
const update_customer_dto_1 = require("./dto/update-customer.dto");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const customer_mapper_1 = require("./mappers/customer.mapper");
let CustomerController = class CustomerController {
    createCustomerUseCase;
    findAllCustomersUseCase;
    findCustomerByUuidUseCase;
    updateCustomerUseCase;
    deleteCustomerUseCase;
    constructor(createCustomerUseCase, findAllCustomersUseCase, findCustomerByUuidUseCase, updateCustomerUseCase, deleteCustomerUseCase) {
        this.createCustomerUseCase = createCustomerUseCase;
        this.findAllCustomersUseCase = findAllCustomersUseCase;
        this.findCustomerByUuidUseCase = findCustomerByUuidUseCase;
        this.updateCustomerUseCase = updateCustomerUseCase;
        this.deleteCustomerUseCase = deleteCustomerUseCase;
    }
    async create(createCustomerDto) {
        const customer = await this.createCustomerUseCase.execute(createCustomerDto);
        return customer_mapper_1.CustomerMapper.toResponse(customer);
    }
    async findAll() {
        const customers = await this.findAllCustomersUseCase.execute();
        return customer_mapper_1.CustomerMapper.toCollectionResponse(customers);
    }
    async findOne(uuid) {
        const customer = await this.findCustomerByUuidUseCase.execute(uuid);
        return customer_mapper_1.CustomerMapper.toResponse(customer);
    }
    async update(uuid, updateCustomerDto) {
        const customer = await this.updateCustomerUseCase.execute(uuid, updateCustomerDto);
        return customer_mapper_1.CustomerMapper.toResponse(customer);
    }
    async remove(uuid) {
        return this.deleteCustomerUseCase.execute(uuid);
    }
};
exports.CustomerController = CustomerController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_customer_dto_1.CreateCustomerDto]),
    __metadata("design:returntype", Promise)
], CustomerController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CustomerController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':uuid'),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CustomerController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':uuid'),
    __param(0, (0, common_1.Param)('uuid')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_customer_dto_1.UpdateCustomerDto]),
    __metadata("design:returntype", Promise)
], CustomerController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':uuid'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CustomerController.prototype, "remove", null);
exports.CustomerController = CustomerController = __decorate([
    (0, roles_decorator_1.Roles)('ADMIN', 'OPERATOR'),
    (0, common_1.Controller)('customers'),
    __metadata("design:paramtypes", [create_customer_use_case_1.CreateCustomerUseCase,
        find_all_customers_use_case_1.FindAllCustomersUseCase,
        find_customer_by_id_use_case_1.FindCustomerByUuidUseCase,
        update_customer_use_case_1.UpdateCustomerUseCase,
        delete_customer_use_case_1.DeleteCustomerUseCase])
], CustomerController);
//# sourceMappingURL=customer.controller.js.map