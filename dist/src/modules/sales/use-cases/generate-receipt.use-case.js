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
exports.GenerateReceiptUseCase = void 0;
const common_1 = require("@nestjs/common");
const sale_repository_1 = require("../repositories/sale.repository");
const custom_exception_1 = require("../../../common/exceptions/custom.exception");
let GenerateReceiptUseCase = class GenerateReceiptUseCase {
    saleRepository;
    constructor(saleRepository) {
        this.saleRepository = saleRepository;
    }
    async execute(saleUuid) {
        const sale = await this.saleRepository.findByUuid(saleUuid);
        if (!sale) {
            throw new custom_exception_1.CustomException({
                message: 'Atenção!',
                statusCode: common_1.HttpStatus.NOT_FOUND,
                data: 'Venda não encontrada',
            });
        }
        const lines = [];
        lines.push('================================');
        lines.push('       CLOTHING STORE API       ');
        lines.push('================================');
        lines.push(`Date: ${sale.createdAt.toLocaleString()}`);
        lines.push(`Sale ID: ${sale.uuid.substring(0, 8)}`);
        lines.push('--------------------------------');
        lines.push('ITEM        QTY    PRICE   TOTAL');
        sale.items?.forEach((saleItem) => {
            const name = 'Item'.padEnd(10);
            const qty = saleItem.quantity.toString().padStart(5);
            const price = saleItem.price.toFixed(2).padStart(8);
            const total = (saleItem.quantity * saleItem.price).toFixed(2).padStart(8);
            lines.push(`${name} ${qty} ${price} ${total}`);
        });
        lines.push('--------------------------------');
        lines.push(`TOTAL:            $ ${sale.totalValue.toFixed(2).padStart(10)}`);
        lines.push('--------------------------------');
        lines.push('PAYMENTS:');
        sale.payments?.forEach((salePayment) => {
            lines.push(`${salePayment.method.padEnd(15)}: $ ${salePayment.amount
                .toFixed(2)
                .padStart(10)}`);
        });
        lines.push('================================');
        lines.push('    THANK YOU FOR SHOPPING!     ');
        lines.push('================================');
        return lines.join('\n');
    }
};
exports.GenerateReceiptUseCase = GenerateReceiptUseCase;
exports.GenerateReceiptUseCase = GenerateReceiptUseCase = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [sale_repository_1.SaleRepository])
], GenerateReceiptUseCase);
//# sourceMappingURL=generate-receipt.use-case.js.map