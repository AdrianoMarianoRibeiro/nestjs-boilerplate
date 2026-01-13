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
exports.CashierController = void 0;
const common_1 = require("@nestjs/common");
const open_cashier_use_case_1 = require("./use-cases/open-cashier.use-case");
const close_cashier_use_case_1 = require("./use-cases/close-cashier.use-case");
const open_cashier_session_dto_1 = require("./dto/open-cashier-session.dto");
const close_cashier_session_dto_1 = require("./dto/close-cashier-session.dto");
const cashier_repository_1 = require("./repositories/cashier.repository");
const hateoas_util_1 = require("../../common/utils/hateoas.util");
let CashierController = class CashierController {
    openCashierUseCase;
    closeCashierUseCase;
    cashierRepository;
    constructor(openCashierUseCase, closeCashierUseCase, cashierRepository) {
        this.openCashierUseCase = openCashierUseCase;
        this.closeCashierUseCase = closeCashierUseCase;
        this.cashierRepository = cashierRepository;
    }
    async open(dto) {
        const session = await this.openCashierUseCase.execute(dto);
        return hateoas_util_1.HateoasUtil.format(session, [
            { rel: 'self', method: 'GET', href: `/cashier/session/${session.uuid}` },
            { rel: 'close', method: 'POST', href: `/cashier/${session.uuid}/close` },
        ]);
    }
    async close(uuid, dto) {
        const session = await this.closeCashierUseCase.execute(uuid, dto);
        return hateoas_util_1.HateoasUtil.format(session, [
            { rel: 'self', method: 'GET', href: `/cashier/session/${session.uuid}` },
        ]);
    }
    async findActive(userUuid) {
        const session = await this.cashierRepository.findActiveSession(userUuid);
        if (!session)
            return null;
        return hateoas_util_1.HateoasUtil.format(session, [
            { rel: 'self', method: 'GET', href: `/cashier/session/${session.uuid}` },
            { rel: 'close', method: 'POST', href: `/cashier/${session.uuid}/close` },
        ]);
    }
    async findOne(uuid) {
        const session = await this.cashierRepository.findByUuid(uuid);
        if (!session)
            return null;
        return hateoas_util_1.HateoasUtil.format(session, [
            { rel: 'self', method: 'GET', href: `/cashier/session/${session.uuid}` },
        ]);
    }
};
exports.CashierController = CashierController;
__decorate([
    (0, common_1.Post)('open'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [open_cashier_session_dto_1.OpenCashierSessionDto]),
    __metadata("design:returntype", Promise)
], CashierController.prototype, "open", null);
__decorate([
    (0, common_1.Post)(':uuid/close'),
    __param(0, (0, common_1.Param)('uuid')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, close_cashier_session_dto_1.CloseCashierSessionDto]),
    __metadata("design:returntype", Promise)
], CashierController.prototype, "close", null);
__decorate([
    (0, common_1.Get)('active/:userUuid'),
    __param(0, (0, common_1.Param)('userUuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CashierController.prototype, "findActive", null);
__decorate([
    (0, common_1.Get)('session/:uuid'),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CashierController.prototype, "findOne", null);
exports.CashierController = CashierController = __decorate([
    (0, common_1.Controller)('cashier'),
    __metadata("design:paramtypes", [open_cashier_use_case_1.OpenCashierUseCase,
        close_cashier_use_case_1.CloseCashierUseCase,
        cashier_repository_1.CashierRepository])
], CashierController);
//# sourceMappingURL=cashier.controller.js.map