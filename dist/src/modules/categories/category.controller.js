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
exports.CategoryController = void 0;
const common_1 = require("@nestjs/common");
const create_category_use_case_1 = require("./use-cases/create-category.use-case");
const find_all_categories_use_case_1 = require("./use-cases/find-all-categories.use-case");
const find_category_by_uuid_use_case_1 = require("./use-cases/find-category-by-uuid.use-case");
const update_category_use_case_1 = require("./use-cases/update-category.use-case");
const delete_category_use_case_1 = require("./use-cases/delete-category.use-case");
const create_category_dto_1 = require("./dto/create-category.dto");
const update_category_dto_1 = require("./dto/update-category.dto");
const hateoas_util_1 = require("../../common/utils/hateoas.util");
let CategoryController = class CategoryController {
    createCategoryUseCase;
    findAllCategoriesUseCase;
    findCategoryByUuidUseCase;
    updateCategoryUseCase;
    deleteCategoryUseCase;
    constructor(createCategoryUseCase, findAllCategoriesUseCase, findCategoryByUuidUseCase, updateCategoryUseCase, deleteCategoryUseCase) {
        this.createCategoryUseCase = createCategoryUseCase;
        this.findAllCategoriesUseCase = findAllCategoriesUseCase;
        this.findCategoryByUuidUseCase = findCategoryByUuidUseCase;
        this.updateCategoryUseCase = updateCategoryUseCase;
        this.deleteCategoryUseCase = deleteCategoryUseCase;
    }
    async create(createCategoryDto) {
        const category = await this.createCategoryUseCase.execute(createCategoryDto);
        return hateoas_util_1.HateoasUtil.format(category, [
            { rel: 'self', method: 'GET', href: `/categories/${category.uuid}` },
            { rel: 'update', method: 'PUT', href: `/categories/${category.uuid}` },
            { rel: 'delete', method: 'DELETE', href: `/categories/${category.uuid}` },
            { rel: 'all', method: 'GET', href: '/categories' },
        ]);
    }
    async findAll() {
        const categories = await this.findAllCategoriesUseCase.execute();
        return hateoas_util_1.HateoasUtil.formatCollection(categories.map((category) => hateoas_util_1.HateoasUtil.format(category, [
            { rel: 'self', method: 'GET', href: `/categories/${category.uuid}` },
        ])), [{ rel: 'create', method: 'POST', href: '/categories' }]);
    }
    async findOne(uuid) {
        const category = await this.findCategoryByUuidUseCase.execute(uuid);
        return hateoas_util_1.HateoasUtil.format(category, [
            { rel: 'self', method: 'GET', href: `/categories/${category.uuid}` },
            { rel: 'update', method: 'PUT', href: `/categories/${category.uuid}` },
            { rel: 'delete', method: 'DELETE', href: `/categories/${category.uuid}` },
            { rel: 'all', method: 'GET', href: '/categories' },
        ]);
    }
    async update(uuid, updateCategoryDto) {
        const category = await this.updateCategoryUseCase.execute(uuid, updateCategoryDto);
        return hateoas_util_1.HateoasUtil.format(category, [
            { rel: 'self', method: 'GET', href: `/categories/${category.uuid}` },
            { rel: 'all', method: 'GET', href: '/categories' },
        ]);
    }
    async remove(uuid) {
        await this.deleteCategoryUseCase.execute(uuid);
    }
};
exports.CategoryController = CategoryController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_category_dto_1.CreateCategoryDto]),
    __metadata("design:returntype", Promise)
], CategoryController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CategoryController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':uuid'),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CategoryController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':uuid'),
    __param(0, (0, common_1.Param)('uuid')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_category_dto_1.UpdateCategoryDto]),
    __metadata("design:returntype", Promise)
], CategoryController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':uuid'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('uuid')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CategoryController.prototype, "remove", null);
exports.CategoryController = CategoryController = __decorate([
    (0, common_1.Controller)('categories'),
    __metadata("design:paramtypes", [create_category_use_case_1.CreateCategoryUseCase,
        find_all_categories_use_case_1.FindAllCategoriesUseCase,
        find_category_by_uuid_use_case_1.FindCategoryByUuidUseCase,
        update_category_use_case_1.UpdateCategoryUseCase,
        delete_category_use_case_1.DeleteCategoryUseCase])
], CategoryController);
//# sourceMappingURL=category.controller.js.map