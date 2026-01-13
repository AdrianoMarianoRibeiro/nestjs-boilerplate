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
exports.CashierRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../common/prisma/prisma.service");
const cashier_session_entity_1 = require("../entities/cashier-session.entity");
let CashierRepository = class CashierRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        const session = await this.prisma.cashierSession.create({
            data: {
                userId: data.userId,
                openingBalance: data.openingBalance,
                status: 'OPEN',
            },
        });
        return new cashier_session_entity_1.CashierSessionEntity({
            ...session,
            closingBalance: session.closingBalance ?? undefined,
            closedAt: session.closedAt ?? undefined,
            status: session.status,
        });
    }
    async findActiveSession(userId) {
        const session = await this.prisma.cashierSession.findFirst({
            where: {
                userId,
                closedAt: null,
                deletedAt: null,
            },
        });
        return session
            ? new cashier_session_entity_1.CashierSessionEntity({
                ...session,
                closingBalance: session.closingBalance ?? undefined,
                closedAt: session.closedAt ?? undefined,
                status: session.status,
            })
            : null;
    }
    async findActiveSessionByUserUuid(userUuid) {
        const session = await this.prisma.cashierSession.findFirst({
            where: {
                user: { uuid: userUuid },
                closedAt: null,
                deletedAt: null,
            },
            include: { user: true },
        });
        return session
            ? new cashier_session_entity_1.CashierSessionEntity({
                ...session,
                closingBalance: session.closingBalance ?? undefined,
                closedAt: session.closedAt ?? undefined,
                status: session.status,
            })
            : null;
    }
    async update(uuid, data) {
        const session = await this.prisma.cashierSession.update({
            where: { uuid, deletedAt: null },
            data: {
                openingBalance: data.openingBalance,
                closingBalance: data.closingBalance,
                closedAt: data.closedAt,
                status: data.status,
            },
        });
        return new cashier_session_entity_1.CashierSessionEntity({
            ...session,
            closingBalance: session.closingBalance ?? undefined,
            closedAt: session.closedAt ?? undefined,
            status: session.status,
        });
    }
    async findByUuid(uuid) {
        const session = await this.prisma.cashierSession.findUnique({
            where: { uuid, deletedAt: null },
        });
        return session
            ? new cashier_session_entity_1.CashierSessionEntity({
                ...session,
                closingBalance: session.closingBalance ?? undefined,
                closedAt: session.closedAt ?? undefined,
                status: session.status,
            })
            : null;
    }
    async delete(uuid) {
        await this.prisma.cashierSession.update({
            where: { uuid },
            data: { deletedAt: new Date() },
        });
    }
};
exports.CashierRepository = CashierRepository;
exports.CashierRepository = CashierRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CashierRepository);
//# sourceMappingURL=cashier.repository.js.map