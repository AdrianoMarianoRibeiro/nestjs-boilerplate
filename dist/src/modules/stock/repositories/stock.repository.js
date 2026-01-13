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
exports.StockRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../common/prisma/prisma.service");
const stock_movement_entity_1 = require("../entities/stock-movement.entity");
const uuid_util_1 = require("../../../common/utils/uuid.util");
let StockRepository = class StockRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        const movement = await this.prisma.stockMovement.create({
            data: {
                productId: BigInt(data.productId),
                type: data.type,
                quantity: data.quantity,
                reason: data.reason,
                uuid: (0, uuid_util_1.generateUuidV7)(),
            },
        });
        return new stock_movement_entity_1.StockMovementEntity({
            ...movement,
            reason: movement.reason ?? undefined,
            type: movement.type,
        });
    }
    async findByProductUuid(productUuid) {
        const movements = await this.prisma.stockMovement.findMany({
            where: {
                product: { uuid: productUuid },
                deletedAt: null,
            },
        });
        return movements.map((m) => new stock_movement_entity_1.StockMovementEntity({
            ...m,
            reason: m.reason ?? undefined,
            type: m.type,
        }));
    }
    async findAll() {
        const movements = await this.prisma.stockMovement.findMany({
            where: { deletedAt: null },
        });
        return movements.map((m) => new stock_movement_entity_1.StockMovementEntity({
            ...m,
            reason: m.reason ?? undefined,
            type: m.type,
        }));
    }
    async findByUuid(uuid) {
        const movement = await this.prisma.stockMovement.findUnique({
            where: { uuid, deletedAt: null },
        });
        return movement
            ? new stock_movement_entity_1.StockMovementEntity({
                ...movement,
                reason: movement.reason ?? undefined,
                type: movement.type,
            })
            : null;
    }
    async delete(uuid) {
        await this.prisma.stockMovement.update({
            where: { uuid },
            data: { deletedAt: new Date() },
        });
    }
};
exports.StockRepository = StockRepository;
exports.StockRepository = StockRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StockRepository);
//# sourceMappingURL=stock.repository.js.map