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
exports.ProductController = void 0;
const common_1 = require("@nestjs/common");
const create_product_use_case_1 = require("./use-cases/create-product.use-case");
const find_all_products_use_case_1 = require("./use-cases/find-all-products.use-case");
const find_product_by_uuid_use_case_1 = require("./use-cases/find-product-by-uuid.use-case");
const update_product_use_case_1 = require("./use-cases/update-product.use-case");
const delete_product_use_case_1 = require("./use-cases/delete-product.use-case");
const create_product_dto_1 = require("./dto/create-product.dto");
const update_product_dto_1 = require("./dto/update-product.dto");
const hateoas_util_1 = require("../../common/utils/hateoas.util");
let ProductController = class ProductController {
    createProductUseCase;
    findAllProductsUseCase;
    findProductByUuidUseCase;
    updateProductUseCase;
    deleteProductUseCase;
    constructor(createProductUseCase, findAllProductsUseCase, findProductByUuidUseCase, updateProductUseCase, deleteProductUseCase) {
        this.createProductUseCase = createProductUseCase;
        this.findAllProductsUseCase = findAllProductsUseCase;
        this.findProductByUuidUseCase = findProductByUuidUseCase;
        this.updateProductUseCase = updateProductUseCase;
        this.deleteProductUseCase = deleteProductUseCase;
    }
    async create(createProductDto) {
        const product = await this.createProductUseCase.execute(createProductDto);
        return hateoas_util_1.HateoasUtil.format(product, [
            { rel: 'self', method: 'GET', href: `/products/${product.uuid}` },
            { rel: 'update', method: 'PUT', href: `/products/${product.uuid}` },
            { rel: 'delete', method: 'DELETE', href: `/products/${product.uuid}` },
            { rel: 'all', method: 'GET', href: '/products' },
        ]);
    }
    async findAll() {
        const products = await this.findAllProductsUseCase.execute();
        return hateoas_util_1.HateoasUtil.formatCollection(products.map((product) => hateoas_util_1.HateoasUtil.format(product, [
            { rel: 'self', method: 'GET', href: `/products/${product.uuid}` },
        ])), [{ rel: 'create', method: 'POST', href: '/products' }]);
    }
    async findOne(uuid) {
        const product = await this.findProductByUuidUseCase.execute(uuid);
        return hateoas_util_1.HateoasUtil.format(product, [
            { rel: 'self', method: 'GET', href: `/products/${product.uuid}` },
            { rel: 'update', method: 'PUT', href: `/products/${product.uuid}` },
            { rel: 'delete', method: 'DELETE', href: `/products/${product.uuid}` },
            { rel: 'all', method: 'GET', href: '/products' },
        ]);
    }
    async update(uuid, updateProductDto) {
        const product = await this.updateProductUseCase.execute(uuid, updateProductDto);
        return hateoas_util_1.HateoasUtil.format(product, [
            { rel: 'self', method: 'GET', href: `/products/${product.uuid}` },
            { rel: 'all', method: 'GET', href: '/products' },
        ]);
    }
    async remove(uuid) {
        await this.deleteProductUseCase.execute(uuid);
    }
};
exports.ProductController = ProductController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_product_dto_1.CreateProductDto]),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':uuid'),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':uuid'),
    __param(0, (0, common_1.Param)('uuid')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_product_dto_1.UpdateProductDto]),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':uuid'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProductController.prototype, "remove", null);
exports.ProductController = ProductController = __decorate([
    (0, common_1.Controller)('products'),
    __metadata("design:paramtypes", [create_product_use_case_1.CreateProductUseCase,
        find_all_products_use_case_1.FindAllProductsUseCase,
        find_product_by_uuid_use_case_1.FindProductByUuidUseCase,
        update_product_use_case_1.UpdateProductUseCase,
        delete_product_use_case_1.DeleteProductUseCase])
], ProductController);
//# sourceMappingURL=product.controller.js.map