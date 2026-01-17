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
exports.CloseCashierUseCase = void 0;
const common_1 = require("@nestjs/common");
const cashier_repository_1 = require("../repositories/cashier.repository");
const custom_exception_1 = require("../../../common/exceptions/custom.exception");
let CloseCashierUseCase = class CloseCashierUseCase {
    cashierRepository;
    constructor(cashierRepository) {
        this.cashierRepository = cashierRepository;
    }
    async execute(uuid, dto) {
        const session = await this.cashierRepository.findByUuid(uuid);
        if (!session) {
            throw new custom_exception_1.CustomException({
                message: 'Atenção!',
                statusCode: common_1.HttpStatus.NOT_FOUND,
                data: 'Sessão de caixa não encontrada',
            });
        }
        if (session.status === 'CLOSED') {
            throw new custom_exception_1.CustomException({
                message: 'Atenção!',
                statusCode: common_1.HttpStatus.BAD_REQUEST,
                data: 'Sessão de caixa já está fechada',
            });
        }
        return this.cashierRepository.update(uuid, {
            closingBalance: dto.closingBalance,
            status: 'CLOSED',
            closedAt: new Date(),
        });
    }
};
exports.CloseCashierUseCase = CloseCashierUseCase;
exports.CloseCashierUseCase = CloseCashierUseCase = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [cashier_repository_1.CashierRepository])
], CloseCashierUseCase);
//# sourceMappingURL=close-cashier.use-case.js.map