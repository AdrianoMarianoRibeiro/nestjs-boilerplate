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
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegisterStockMovementUseCase = void 0;
const common_1 = require("@nestjs/common");
const stock_repository_1 = require("../repositories/stock.repository");
const product_repository_1 = require("../../products/repositories/product.repository");
const create_stock_movement_dto_1 = require("../dto/create-stock-movement.dto");
const custom_exception_1 = require("../../../common/exceptions/custom.exception");
let RegisterStockMovementUseCase = class RegisterStockMovementUseCase {
    stockRepository;
    productRepository;
    constructor(stockRepository, productRepository) {
        this.stockRepository = stockRepository;
        this.productRepository = productRepository;
    }
    async execute(dto) {
        const product = await this.productRepository.findByUuid(dto.productId);
        if (!product) {
            throw new custom_exception_1.CustomException({
                message: 'Atenção!',
                statusCode: common_1.HttpStatus.NOT_FOUND,
                data: `Produto com UUID ${dto.productId} não encontrado`,
            });
        }
        const movement = await this.stockRepository.create({
            productId: product.id,
            type: dto.type,
            quantity: dto.quantity,
            reason: dto.reason,
        });
        const quantityUpdate = dto.type === create_stock_movement_dto_1.StockMovementType.IN ? dto.quantity : -dto.quantity;
        await this.productRepository.updateStock(product.uuid, quantityUpdate);
        return movement;
    }
};
exports.RegisterStockMovementUseCase = RegisterStockMovementUseCase;
exports.RegisterStockMovementUseCase = RegisterStockMovementUseCase = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [stock_repository_1.StockRepository,
        product_repository_1.ProductRepository])
], RegisterStockMovementUseCase);
//# sourceMappingURL=register-stock-movement.use-case.js.map