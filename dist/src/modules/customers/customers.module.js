"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomersModule = void 0;
const common_1 = require("@nestjs/common");
const customer_controller_1 = require("./customer.controller");
const customer_repository_1 = require("./repositories/customer.repository");
const create_customer_use_case_1 = require("./use-cases/create-customer.use-case");
const find_all_customers_use_case_1 = require("./use-cases/find-all-customers.use-case");
const find_customer_by_id_use_case_1 = require("./use-cases/find-customer-by-id.use-case");
const update_customer_use_case_1 = require("./use-cases/update-customer.use-case");
const delete_customer_use_case_1 = require("./use-cases/delete-customer.use-case");
let CustomersModule = class CustomersModule {
};
exports.CustomersModule = CustomersModule;
exports.CustomersModule = CustomersModule = __decorate([
    (0, common_1.Module)({
        controllers: [customer_controller_1.CustomerController],
        providers: [
            customer_repository_1.CustomerRepository,
            create_customer_use_case_1.CreateCustomerUseCase,
            find_all_customers_use_case_1.FindAllCustomersUseCase,
            find_customer_by_id_use_case_1.FindCustomerByUuidUseCase,
            update_customer_use_case_1.UpdateCustomerUseCase,
            delete_customer_use_case_1.DeleteCustomerUseCase,
        ],
        exports: [customer_repository_1.CustomerRepository],
    })
], CustomersModule);
//# sourceMappingURL=customers.module.js.map