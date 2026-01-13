"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsModule = void 0;
const common_1 = require("@nestjs/common");
const product_controller_1 = require("./product.controller");
const create_product_use_case_1 = require("./use-cases/create-product.use-case");
const find_all_products_use_case_1 = require("./use-cases/find-all-products.use-case");
const find_product_by_uuid_use_case_1 = require("./use-cases/find-product-by-uuid.use-case");
const update_product_use_case_1 = require("./use-cases/update-product.use-case");
const delete_product_use_case_1 = require("./use-cases/delete-product.use-case");
const product_repository_1 = require("./repositories/product.repository");
const prisma_module_1 = require("../../common/prisma/prisma.module");
const categories_module_1 = require("../categories/categories.module");
let ProductsModule = class ProductsModule {
};
exports.ProductsModule = ProductsModule;
exports.ProductsModule = ProductsModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, categories_module_1.CategoriesModule],
        controllers: [product_controller_1.ProductController],
        providers: [
            create_product_use_case_1.CreateProductUseCase,
            find_all_products_use_case_1.FindAllProductsUseCase,
            find_product_by_uuid_use_case_1.FindProductByUuidUseCase,
            update_product_use_case_1.UpdateProductUseCase,
            delete_product_use_case_1.DeleteProductUseCase,
            product_repository_1.ProductRepository,
        ],
        exports: [product_repository_1.ProductRepository],
    })
], ProductsModule);
//# sourceMappingURL=products.module.js.map