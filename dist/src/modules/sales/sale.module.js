"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SaleModule = void 0;
const common_1 = require("@nestjs/common");
const sale_controller_1 = require("./sale.controller");
const execute_sale_use_case_1 = require("./use-cases/execute-sale.use-case");
const generate_receipt_use_case_1 = require("./use-cases/generate-receipt.use-case");
const find_sale_by_uuid_use_case_1 = require("./use-cases/find-sale-by-uuid.use-case");
const sale_repository_1 = require("./repositories/sale.repository");
const products_module_1 = require("../products/products.module");
const cashier_module_1 = require("../cashier/cashier.module");
const stock_module_1 = require("../stock/stock.module");
const prisma_module_1 = require("../../common/prisma/prisma.module");
const users_module_1 = require("../users/users.module");
const customers_module_1 = require("../customers/customers.module");
let SaleModule = class SaleModule {
};
exports.SaleModule = SaleModule;
exports.SaleModule = SaleModule = __decorate([
    (0, common_1.Module)({
        imports: [
            prisma_module_1.PrismaModule,
            products_module_1.ProductsModule,
            cashier_module_1.CashierModule,
            stock_module_1.StockModule,
            users_module_1.UsersModule,
            customers_module_1.CustomersModule,
        ],
        controllers: [sale_controller_1.SaleController],
        providers: [
            execute_sale_use_case_1.ExecuteSaleUseCase,
            generate_receipt_use_case_1.GenerateReceiptUseCase,
            find_sale_by_uuid_use_case_1.FindSaleByUuidUseCase,
            sale_repository_1.SaleRepository,
        ],
        exports: [sale_repository_1.SaleRepository],
    })
], SaleModule);
//# sourceMappingURL=sale.module.js.map