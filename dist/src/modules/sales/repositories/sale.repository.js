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
exports.SaleRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../common/prisma/prisma.service");
const sale_entity_1 = require("../entities/sale.entity");
const uuid_util_1 = require("../../../common/utils/uuid.util");
let SaleRepository = class SaleRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        const sale = await this.prisma.sale.create({
            data: {
                uuid: (0, uuid_util_1.generateUuidV7)(),
                totalValue: data.totalValue,
                status: 'OPEN',
                customer: data.customerUuid
                    ? { connect: { uuid: data.customerUuid } }
                    : undefined,
                user: { connect: { uuid: data.userUuid } },
                cashierSession: { connect: { uuid: data.cashierSessionUuid } },
                items: {
                    create: data.items.map((item) => ({
                        uuid: (0, uuid_util_1.generateUuidV7)(),
                        product: { connect: { uuid: item.productUuid } },
                        quantity: item.quantity,
                        price: item.price,
                    })),
                },
                payments: {
                    create: data.payments.map((payment) => ({
                        uuid: (0, uuid_util_1.generateUuidV7)(),
                        method: payment.method,
                        amount: payment.amount,
                        installments: payment.installments,
                    })),
                },
            },
            include: {
                items: true,
                payments: true,
            },
        });
        return new sale_entity_1.SaleEntity({
            ...sale,
            customerId: sale.customerId ?? undefined,
            status: sale.status,
            items: sale.items.map((i) => new sale_entity_1.SaleItemEntity(i)),
            payments: sale.payments.map((p) => new sale_entity_1.SalePaymentEntity({
                ...p,
                installments: p.installments ?? undefined,
                method: p.method,
            })),
        });
    }
    async findAll() {
        const sales = await this.prisma.sale.findMany({
            where: { deletedAt: null },
            include: { items: true, payments: true },
            orderBy: { createdAt: 'desc' },
        });
        return sales.map((s) => new sale_entity_1.SaleEntity({
            ...s,
            customerId: s.customerId ?? undefined,
            status: s.status,
            items: s.items.map((i) => new sale_entity_1.SaleItemEntity(i)),
            payments: s.payments.map((p) => new sale_entity_1.SalePaymentEntity({
                ...p,
                installments: p.installments ?? undefined,
                method: p.method,
            })),
        }));
    }
    async findByUuid(uuid) {
        const sale = await this.prisma.sale.findUnique({
            where: { uuid, deletedAt: null },
            include: { items: true, payments: true },
        });
        if (!sale)
            return null;
        return new sale_entity_1.SaleEntity({
            ...sale,
            customerId: sale.customerId ?? undefined,
            status: sale.status,
            items: sale.items.map((i) => new sale_entity_1.SaleItemEntity(i)),
            payments: sale.payments.map((p) => new sale_entity_1.SalePaymentEntity({
                ...p,
                installments: p.installments ?? undefined,
                method: p.method,
            })),
        });
    }
    async delete(uuid) {
        await this.prisma.sale.update({
            where: { uuid },
            data: { deletedAt: new Date(), status: 'CANCELED' },
        });
    }
};
exports.SaleRepository = SaleRepository;
exports.SaleRepository = SaleRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SaleRepository);
//# sourceMappingURL=sale.repository.js.map