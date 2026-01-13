"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoriesModule = void 0;
const common_1 = require("@nestjs/common");
const category_controller_1 = require("./category.controller");
const create_category_use_case_1 = require("./use-cases/create-category.use-case");
const find_all_categories_use_case_1 = require("./use-cases/find-all-categories.use-case");
const find_category_by_uuid_use_case_1 = require("./use-cases/find-category-by-uuid.use-case");
const update_category_use_case_1 = require("./use-cases/update-category.use-case");
const delete_category_use_case_1 = require("./use-cases/delete-category.use-case");
const category_repository_1 = require("./repositories/category.repository");
const prisma_module_1 = require("../../common/prisma/prisma.module");
let CategoriesModule = class CategoriesModule {
};
exports.CategoriesModule = CategoriesModule;
exports.CategoriesModule = CategoriesModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule],
        controllers: [category_controller_1.CategoryController],
        providers: [
            create_category_use_case_1.CreateCategoryUseCase,
            find_all_categories_use_case_1.FindAllCategoriesUseCase,
            find_category_by_uuid_use_case_1.FindCategoryByUuidUseCase,
            update_category_use_case_1.UpdateCategoryUseCase,
            delete_category_use_case_1.DeleteCategoryUseCase,
            category_repository_1.CategoryRepository,
        ],
        exports: [category_repository_1.CategoryRepository],
    })
], CategoriesModule);
//# sourceMappingURL=categories.module.js.map