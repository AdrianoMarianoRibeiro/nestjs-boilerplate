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
const user_repository_1 = require("../../users/repositories/user.repository");
const customer_repository_1 = require("../../customers/repositories/customer.repository");
const custom_exception_1 = require("../../../common/exceptions/custom.exception");
let ExecuteSaleUseCase = class ExecuteSaleUseCase {
    saleRepository;
    productRepository;
    cashierRepository;
    userRepository;
    customerRepository;
    registerStockMovementUseCase;
    constructor(saleRepository, productRepository, cashierRepository, userRepository, customerRepository, registerStockMovementUseCase) {
        this.saleRepository = saleRepository;
        this.productRepository = productRepository;
        this.cashierRepository = cashierRepository;
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.registerStockMovementUseCase = registerStockMovementUseCase;
    }
    async execute(dto) {
        const user = await this.userRepository.findByUuid(dto.userId);
        if (!user) {
            throw new custom_exception_1.CustomException({
                message: 'Atenção!',
                statusCode: common_1.HttpStatus.NOT_FOUND,
                data: `Usuário com UUID ${dto.userId} não encontrado`,
            });
        }
        const activeSession = await this.cashierRepository.findActiveSession(user.id);
        if (!activeSession) {
            throw new custom_exception_1.CustomException({
                message: 'Atenção!',
                statusCode: common_1.HttpStatus.BAD_REQUEST,
                data: 'Usuário não possui uma sessão de caixa ativa',
            });
        }
        let customerId = null;
        if (dto.customerId) {
            const customer = await this.customerRepository.findByUuid(dto.customerId);
            if (!customer) {
                throw new custom_exception_1.CustomException({
                    message: 'Atenção!',
                    statusCode: common_1.HttpStatus.NOT_FOUND,
                    data: `Cliente com UUID ${dto.customerId} não encontrado`,
                });
            }
            customerId = customer.id;
        }
        const saleItems = [];
        let totalValue = 0;
        for (const item of dto.items) {
            const product = await this.productRepository.findByUuid(item.productId);
            if (!product) {
                throw new custom_exception_1.CustomException({
                    message: 'Atenção!',
                    statusCode: common_1.HttpStatus.NOT_FOUND,
                    data: `Produto com UUID ${item.productId} não encontrado`,
                });
            }
            if (product.stockQuantity < item.quantity) {
                throw new custom_exception_1.CustomException({
                    message: 'Atenção!',
                    statusCode: common_1.HttpStatus.BAD_REQUEST,
                    data: `Estoque insuficiente para o produto ${product.name}`,
                });
            }
            saleItems.push({
                productId: product.id,
                quantity: item.quantity,
                price: product.salePrice,
            });
            totalValue += product.salePrice * item.quantity;
        }
        const sale = await this.saleRepository.create({
            customerId,
            userId: user.id,
            cashierSessionId: activeSession.id,
            totalValue,
            items: saleItems,
            payments: dto.payments,
        });
        for (const item of dto.items) {
            await this.registerStockMovementUseCase.execute({
                productId: item.productId,
                type: create_stock_movement_dto_1.StockMovementType.OUT,
                quantity: item.quantity,
                reason: `Venda ${sale.uuid}`,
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
        user_repository_1.UserRepository,
        customer_repository_1.CustomerRepository,
        register_stock_movement_use_case_1.RegisterStockMovementUseCase])
], ExecuteSaleUseCase);
//# sourceMappingURL=execute-sale.use-case.js.map