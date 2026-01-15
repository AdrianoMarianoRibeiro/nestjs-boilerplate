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
const customer_entity_1 = require("../../customers/entities/customer.entity");
const user_entity_1 = require("../../users/entities/user.entity");
const cashier_session_entity_1 = require("../../cashier/entities/cashier-session.entity");
const product_entity_1 = require("../../products/entities/product.entity");
let SaleRepository = class SaleRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        const sale = await this.prisma.sale.create({
            data: {
                totalValue: data.totalValue,
                status: 'OPEN',
                customerId: data.customerId,
                userId: data.userId,
                cashierSessionId: data.cashierSessionId,
                items: {
                    create: data.items.map((saleItem) => ({
                        productId: saleItem.productId,
                        quantity: saleItem.quantity,
                        price: saleItem.price,
                    })),
                },
                payments: {
                    create: data.payments.map((salePayment) => ({
                        method: salePayment.method,
                        amount: salePayment.amount,
                        installments: salePayment.installments,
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
            status: sale.status,
            customer: sale.customerId
                ? new customer_entity_1.CustomerEntity({ id: sale.customerId })
                : undefined,
            user: new user_entity_1.UserEntity({ id: sale.userId }),
            cashierSession: new cashier_session_entity_1.CashierSessionEntity({ id: sale.cashierSessionId }),
            items: sale.items.map((saleItem) => new sale_entity_1.SaleItemEntity({
                ...saleItem,
                product: new product_entity_1.ProductEntity({ id: saleItem.productId }),
            })),
            payments: sale.payments.map((salePayment) => new sale_entity_1.SalePaymentEntity({
                ...salePayment,
                installments: salePayment.installments ?? undefined,
                method: salePayment.method,
            })),
        });
    }
    async findAll() {
        const sales = await this.prisma.sale.findMany({
            where: { deletedAt: null },
            include: { items: true, payments: true },
            orderBy: { createdAt: 'desc' },
        });
        return sales.map((sale) => new sale_entity_1.SaleEntity({
            ...sale,
            status: sale.status,
            customer: sale.customerId
                ? new customer_entity_1.CustomerEntity({ id: sale.customerId })
                : undefined,
            user: new user_entity_1.UserEntity({ id: sale.userId }),
            cashierSession: new cashier_session_entity_1.CashierSessionEntity({
                id: sale.cashierSessionId,
            }),
            items: sale.items.map((saleItem) => new sale_entity_1.SaleItemEntity({
                ...saleItem,
                product: new product_entity_1.ProductEntity({ id: saleItem.productId }),
            })),
            payments: sale.payments.map((salePayment) => new sale_entity_1.SalePaymentEntity({
                ...salePayment,
                installments: salePayment.installments ?? undefined,
                method: salePayment.method,
            })),
        }));
    }
    async findByUuid(uuid) {
        const sale = await this.prisma.sale.findUnique({
            where: { uuid, deletedAt: null },
            include: { items: { include: { product: true } }, payments: true },
        });
        if (!sale)
            return null;
        return new sale_entity_1.SaleEntity({
            ...sale,
            status: sale.status,
            customer: sale.customerId
                ? new customer_entity_1.CustomerEntity({ id: sale.customerId })
                : undefined,
            user: new user_entity_1.UserEntity({ id: sale.userId }),
            cashierSession: new cashier_session_entity_1.CashierSessionEntity({ id: sale.cashierSessionId }),
            items: sale.items.map((saleItem) => new sale_entity_1.SaleItemEntity({
                ...saleItem,
                product: new product_entity_1.ProductEntity({
                    ...saleItem.product,
                    status: saleItem.product.status,
                }),
            })),
            payments: sale.payments.map((payment) => new sale_entity_1.SalePaymentEntity({
                ...payment,
                installments: payment.installments ?? undefined,
                method: payment.method,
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