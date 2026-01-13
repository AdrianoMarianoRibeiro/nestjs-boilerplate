"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CashierModule = void 0;
const common_1 = require("@nestjs/common");
const cashier_controller_1 = require("./cashier.controller");
const cashier_repository_1 = require("./repositories/cashier.repository");
const open_cashier_use_case_1 = require("./use-cases/open-cashier.use-case");
const close_cashier_use_case_1 = require("./use-cases/close-cashier.use-case");
let CashierModule = class CashierModule {
};
exports.CashierModule = CashierModule;
exports.CashierModule = CashierModule = __decorate([
    (0, common_1.Module)({
        controllers: [cashier_controller_1.CashierController],
        providers: [cashier_repository_1.CashierRepository, open_cashier_use_case_1.OpenCashierUseCase, close_cashier_use_case_1.CloseCashierUseCase],
        exports: [cashier_repository_1.CashierRepository],
    })
], CashierModule);
//# sourceMappingURL=cashier.module.js.map