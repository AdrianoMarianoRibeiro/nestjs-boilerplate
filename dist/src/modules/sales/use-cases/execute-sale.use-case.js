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
exports.ExecuteSaleUseCase = void 0;
const common_1 = require("@nestjs/common");
const sale_repository_1 = require("../repositories/sale.repository");
const product_repository_1 = require("../../products/repositories/product.repository");
const cashier_repository_1 = require("../../cashier/repositories/cashier.repository");
const register_stock_movement_use_case_1 = require("../../stock/use-cases/register-stock-movement.use-case");
const create_stock_movement_dto_1 = require("../../stock/dto/create-stock-movement.dto");
let ExecuteSaleUseCase = class ExecuteSaleUseCase {
    saleRepository;
    productRepository;
    cashierRepository;
    registerStockMovementUseCase;
    constructor(saleRepository, productRepository, cashierRepository, registerStockMovementUseCase) {
        this.saleRepository = saleRepository;
        this.productRepository = productRepository;
        this.cashierRepository = cashierRepository;
        this.registerStockMovementUseCase = registerStockMovementUseCase;
    }
    async execute(dto) {
        const activeSession = await this.cashierRepository.findActiveSession(dto.userId);
        if (!activeSession) {
            throw new common_1.BadRequestException('User does not have an active cashier session');
        }
        const saleItems = [];
        let totalValue = 0;
        for (const item of dto.items) {
            const product = await this.productRepository.findByUuid(item.productId);
            if (!product) {
                throw new common_1.NotFoundException(`Product with UUID ${item.productId} not found`);
            }
            if (product.stockQuantity < item.quantity) {
                throw new common_1.BadRequestException(`Insufficient stock for product ${product.name}`);
            }
            saleItems.push({
                productUuid: item.productId,
                quantity: item.quantity,
                price: product.salePrice,
            });
            totalValue += product.salePrice * item.quantity;
        }
        const sale = await this.saleRepository.create({
            customerUuid: dto.customerId ?? null,
            userUuid: dto.userId,
            cashierSessionUuid: activeSession.uuid,
            totalValue,
            items: saleItems,
            payments: dto.payments,
        });
        for (const item of dto.items) {
            await this.registerStockMovementUseCase.execute({
                productId: item.productId,
                type: create_stock_movement_dto_1.StockMovementType.OUT,
                quantity: item.quantity,
                reason: `Sale ${sale.uuid}`,
            });
        }
        return sale;
    }
};
exports.ExecuteSaleUseCase = ExecuteSaleUseCase;
exports.ExecuteSaleUseCase = ExecuteSaleUseCase = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [sale_repository_1.SaleRepository,
        product_repository_1.ProductRepository,
        cashier_repository_1.CashierRepository,
        register_stock_movement_use_case_1.RegisterStockMovementUseCase])
], ExecuteSaleUseCase);
//# sourceMappingURL=execute-sale.use-case.js.map