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
exports.SaleController = void 0;
const common_1 = require("@nestjs/common");
const execute_sale_use_case_1 = require("./use-cases/execute-sale.use-case");
const generate_receipt_use_case_1 = require("./use-cases/generate-receipt.use-case");
const find_sale_by_uuid_use_case_1 = require("./use-cases/find-sale-by-uuid.use-case");
const create_sale_dto_1 = require("./dto/create-sale.dto");
const sale_repository_1 = require("./repositories/sale.repository");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const sale_mapper_1 = require("./mappers/sale.mapper");
let SaleController = class SaleController {
    executeSaleUseCase;
    generateReceiptUseCase;
    findSaleByUuidUseCase;
    saleRepository;
    constructor(executeSaleUseCase, generateReceiptUseCase, findSaleByUuidUseCase, saleRepository) {
        this.executeSaleUseCase = executeSaleUseCase;
        this.generateReceiptUseCase = generateReceiptUseCase;
        this.findSaleByUuidUseCase = findSaleByUuidUseCase;
        this.saleRepository = saleRepository;
    }
    async execute(createSaleDto) {
        const sale = await this.executeSaleUseCase.execute(createSaleDto);
        return sale_mapper_1.SaleMapper.toResponse(sale);
    }
    async getReceipt(uuid) {
        return this.generateReceiptUseCase.execute(uuid);
    }
    async findAll() {
        const sales = await this.saleRepository.findAll();
        return sale_mapper_1.SaleMapper.toCollectionResponse(sales);
    }
    async findOne(uuid) {
        const sale = await this.findSaleByUuidUseCase.execute(uuid);
        return sale_mapper_1.SaleMapper.toResponse(sale);
    }
};
exports.SaleController = SaleController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_sale_dto_1.CreateSaleDto]),
    __metadata("design:returntype", Promise)
], SaleController.prototype, "execute", null);
__decorate([
    (0, common_1.Get)(':uuid/receipt'),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SaleController.prototype, "getReceipt", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SaleController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':uuid'),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SaleController.prototype, "findOne", null);
exports.SaleController = SaleController = __decorate([
    (0, roles_decorator_1.Roles)('ADMIN', 'OPERATOR'),
    (0, common_1.Controller)('sales'),
    __metadata("design:paramtypes", [execute_sale_use_case_1.ExecuteSaleUseCase,
        generate_receipt_use_case_1.GenerateReceiptUseCase,
        find_sale_by_uuid_use_case_1.FindSaleByUuidUseCase,
        sale_repository_1.SaleRepository])
], SaleController);
//# sourceMappingURL=sale.controller.js.map