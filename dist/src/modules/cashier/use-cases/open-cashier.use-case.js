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
exports.OpenCashierUseCase = void 0;
const common_1 = require("@nestjs/common");
const cashier_repository_1 = require("../repositories/cashier.repository");
const user_repository_1 = require("../../users/repositories/user.repository");
const custom_exception_1 = require("../../../common/exceptions/custom.exception");
let OpenCashierUseCase = class OpenCashierUseCase {
    cashierRepository;
    userRepository;
    constructor(cashierRepository, userRepository) {
        this.cashierRepository = cashierRepository;
        this.userRepository = userRepository;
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
        if (activeSession) {
            throw new custom_exception_1.CustomException({
                message: 'Atenção!',
                statusCode: common_1.HttpStatus.CONFLICT,
                data: 'Usuário já possui uma sessão de caixa aberta',
            });
        }
        return this.cashierRepository.create({
            userId: user.id,
            openingBalance: dto.openingBalance,
        });
    }
};
exports.OpenCashierUseCase = OpenCashierUseCase;
exports.OpenCashierUseCase = OpenCashierUseCase = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [cashier_repository_1.CashierRepository,
        user_repository_1.UserRepository])
], OpenCashierUseCase);
//# sourceMappingURL=open-cashier.use-case.js.map