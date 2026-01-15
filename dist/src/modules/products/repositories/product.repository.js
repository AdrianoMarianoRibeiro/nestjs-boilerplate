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
exports.ProductRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../common/prisma/prisma.service");
const product_entity_1 = require("../entities/product.entity");
let ProductRepository = class ProductRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        const product = await this.prisma.product.create({
            data: {
                ...data,
                categoryId: BigInt(data.categoryId),
            },
        });
        return new product_entity_1.ProductEntity({
            ...product,
            internalCode: product.internalCode ?? undefined,
            barcode: product.barcode ?? undefined,
            status: product.status,
        });
    }
    async findAll() {
        const products = await this.prisma.product.findMany({
            where: { deletedAt: null },
        });
        return products.map((product) => new product_entity_1.ProductEntity({
            ...product,
            internalCode: product.internalCode ?? undefined,
            barcode: product.barcode ?? undefined,
            status: product.status,
        }));
    }
    async findById(id) {
        const product = await this.prisma.product.findUnique({
            where: { id, deletedAt: null },
        });
        return product
            ? new product_entity_1.ProductEntity({
                ...product,
                internalCode: product.internalCode ?? undefined,
                barcode: product.barcode ?? undefined,
                status: product.status,
            })
            : null;
    }
    async findByUuid(uuid) {
        const product = await this.prisma.product.findUnique({
            where: { uuid, deletedAt: null },
        });
        return product
            ? new product_entity_1.ProductEntity({
                ...product,
                internalCode: product.internalCode ?? undefined,
                barcode: product.barcode ?? undefined,
                status: product.status,
            })
            : null;
    }
    async findByCode(code) {
        const product = await this.prisma.product.findFirst({
            where: {
                OR: [{ internalCode: code }, { barcode: code }],
                deletedAt: null,
            },
        });
        return product
            ? new product_entity_1.ProductEntity({
                ...product,
                internalCode: product.internalCode ?? undefined,
                barcode: product.barcode ?? undefined,
                status: product.status,
            })
            : null;
    }
    async update(uuid, data) {
        const product = await this.prisma.product.update({
            where: { uuid, deletedAt: null },
            data: {
                ...data,
                categoryId: data.categoryId ? BigInt(data.categoryId) : undefined,
            },
        });
        return new product_entity_1.ProductEntity({
            ...product,
            internalCode: product.internalCode ?? undefined,
            barcode: product.barcode ?? undefined,
            status: product.status,
        });
    }
    async delete(uuid) {
        await this.prisma.product.update({
            where: { uuid },
            data: { deletedAt: new Date() },
        });
    }
    async updateStock(uuid, quantity) {
        await this.prisma.product.update({
            where: { uuid },
            data: {
                stockQuantity: {
                    increment: quantity,
                },
            },
        });
    }
};
exports.ProductRepository = ProductRepository;
exports.ProductRepository = ProductRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProductRepository);
//# sourceMappingURL=product.repository.js.map