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
exports.CategoryRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../common/prisma/prisma.service");
const category_entity_1 = require("../entities/category.entity");
let CategoryRepository = class CategoryRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        const category = await this.prisma.category.create({
            data,
        });
        return new category_entity_1.CategoryEntity(category);
    }
    async findAll() {
        const categories = await this.prisma.category.findMany({
            where: { deletedAt: null },
        });
        return categories.map((category) => new category_entity_1.CategoryEntity(category));
    }
    async findById(id) {
        const category = await this.prisma.category.findUnique({
            where: { id, deletedAt: null },
        });
        return category ? new category_entity_1.CategoryEntity(category) : null;
    }
    async findByUuid(uuid) {
        const category = await this.prisma.category.findUnique({
            where: { uuid, deletedAt: null },
        });
        return category ? new category_entity_1.CategoryEntity(category) : null;
    }
    async findByName(name) {
        const category = await this.prisma.category.findFirst({
            where: { name, deletedAt: null },
        });
        return category ? new category_entity_1.CategoryEntity(category) : null;
    }
    async update(uuid, data) {
        const category = await this.prisma.category.update({
            where: { uuid, deletedAt: null },
            data,
        });
        return new category_entity_1.CategoryEntity(category);
    }
    async delete(uuid) {
        await this.prisma.category.update({
            where: { uuid },
            data: { deletedAt: new Date() },
        });
    }
};
exports.CategoryRepository = CategoryRepository;
exports.CategoryRepository = CategoryRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CategoryRepository);
//# sourceMappingURL=category.repository.js.map