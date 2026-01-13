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
exports.StockController = void 0;
const common_1 = require("@nestjs/common");
const register_stock_movement_use_case_1 = require("./use-cases/register-stock-movement.use-case");
const find_stock_movement_by_uuid_use_case_1 = require("./use-cases/find-stock-movement-by-uuid.use-case");
const create_stock_movement_dto_1 = require("./dto/create-stock-movement.dto");
const stock_repository_1 = require("./repositories/stock.repository");
const hateoas_util_1 = require("../../common/utils/hateoas.util");
let StockController = class StockController {
    registerStockMovementUseCase;
    findStockMovementByUuidUseCase;
    stockRepository;
    constructor(registerStockMovementUseCase, findStockMovementByUuidUseCase, stockRepository) {
        this.registerStockMovementUseCase = registerStockMovementUseCase;
        this.findStockMovementByUuidUseCase = findStockMovementByUuidUseCase;
        this.stockRepository = stockRepository;
    }
    async register(dto) {
        const movement = await this.registerStockMovementUseCase.execute(dto);
        return hateoas_util_1.HateoasUtil.format(movement, [
            { rel: 'self', method: 'GET', href: `/stock/movements/${movement.uuid}` },
            { rel: 'all', method: 'GET', href: '/stock/movements' },
        ]);
    }
    async findAll() {
        const movements = await this.stockRepository.findAll();
        return hateoas_util_1.HateoasUtil.formatCollection(movements.map((m) => hateoas_util_1.HateoasUtil.format(m, [
            { rel: 'self', method: 'GET', href: `/stock/movements/${m.uuid}` },
        ])), [{ rel: 'create', method: 'POST', href: '/stock/movements' }]);
    }
    async findOne(uuid) {
        const movement = await this.findStockMovementByUuidUseCase.execute(uuid);
        return hateoas_util_1.HateoasUtil.format(movement, [
            { rel: 'self', method: 'GET', href: `/stock/movements/${movement.uuid}` },
        ]);
    }
    async findByProduct(productUuid) {
        const movements = await this.stockRepository.findByProductUuid(productUuid);
        return hateoas_util_1.HateoasUtil.formatCollection(movements.map((m) => hateoas_util_1.HateoasUtil.format(m, [
            { rel: 'self', method: 'GET', href: `/stock/movements/${m.uuid}` },
        ])), [{ rel: 'product', method: 'GET', href: `/products/${productUuid}` }]);
    }
};
exports.StockController = StockController;
__decorate([
    (0, common_1.Post)('movements'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_stock_movement_dto_1.CreateStockMovementDto]),
    __metadata("design:returntype", Promise)
], StockController.prototype, "register", null);
__decorate([
    (0, common_1.Get)('movements'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], StockController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('movements/:uuid'),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StockController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('movements/product/:productUuid'),
    __param(0, (0, common_1.Param)('productUuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], StockController.prototype, "findByProduct", null);
exports.StockController = StockController = __decorate([
    (0, common_1.Controller)('stock'),
    __metadata("design:paramtypes", [register_stock_movement_use_case_1.RegisterStockMovementUseCase,
        find_stock_movement_by_uuid_use_case_1.FindStockMovementByUuidUseCase,
        stock_repository_1.StockRepository])
], StockController);
//# sourceMappingURL=stock.controller.js.map