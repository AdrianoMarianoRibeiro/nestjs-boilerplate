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
exports.CreateProductUseCase = void 0;
const common_1 = require("@nestjs/common");
const product_repository_1 = require("../repositories/product.repository");
const category_repository_1 = require("../../categories/repositories/category.repository");
const custom_exception_1 = require("../../../common/exceptions/custom.exception");
let CreateProductUseCase = class CreateProductUseCase {
    productRepository;
    categoryRepository;
    constructor(productRepository, categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }
    async execute(dto) {
        const category = await this.categoryRepository.findByUuid(dto.categoryId);
        if (!category) {
            throw new custom_exception_1.CustomException({
                message: 'Atenção!',
                statusCode: common_1.HttpStatus.NOT_FOUND,
                data: 'Categoria não encontrada',
            });
        }
        if (dto.internalCode) {
            const existing = await this.productRepository.findByCode(dto.internalCode);
            if (existing) {
                throw new custom_exception_1.CustomException({
                    message: 'Atenção!',
                    statusCode: common_1.HttpStatus.CONFLICT,
                    data: 'Produto com este código interno já existe',
                });
            }
        }
        if (dto.barcode) {
            const existing = await this.productRepository.findByCode(dto.barcode);
            if (existing) {
                throw new custom_exception_1.CustomException({
                    message: 'Atenção!',
                    statusCode: common_1.HttpStatus.CONFLICT,
                    data: 'Produto com este código de barras já existe',
                });
            }
        }
        return this.productRepository.create(dto);
    }
};
exports.CreateProductUseCase = CreateProductUseCase;
exports.CreateProductUseCase = CreateProductUseCase = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [product_repository_1.ProductRepository,
        category_repository_1.CategoryRepository])
], CreateProductUseCase);
//# sourceMappingURL=create-product.use-case.js.map