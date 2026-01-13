import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { StockMovementEntity } from '../entities/stock-movement.entity';
import { generateUuidV7 } from '../../../common/utils/uuid.util';

@Injectable()
export class StockRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    productId: string;
    type: 'IN' | 'OUT';
    quantity: number;
    reason?: string;
  }): Promise<StockMovementEntity> {
    const movement = await this.prisma.stockMovement.create({
      data: {
        productId: BigInt(data.productId),
        type: data.type,
        quantity: data.quantity,
        reason: data.reason,
        uuid: generateUuidV7(),
      },
    });
    return new StockMovementEntity({
      ...movement,
      reason: movement.reason ?? undefined,
      type: movement.type as 'IN' | 'OUT',
    });
  }

  async findByProductUuid(productUuid: string): Promise<StockMovementEntity[]> {
    const movements = await this.prisma.stockMovement.findMany({
      where: {
        product: { uuid: productUuid },
        deletedAt: null,
      },
    });
    return movements.map(
      (m) =>
        new StockMovementEntity({
          ...m,
          reason: m.reason ?? undefined,
          type: m.type as 'IN' | 'OUT',
        }),
    );
  }

  async findAll(): Promise<StockMovementEntity[]> {
    const movements = await this.prisma.stockMovement.findMany({
      where: { deletedAt: null },
    });
    return movements.map(
      (m) =>
        new StockMovementEntity({
          ...m,
          reason: m.reason ?? undefined,
          type: m.type as 'IN' | 'OUT',
        }),
    );
  }

  async findByUuid(uuid: string): Promise<StockMovementEntity | null> {
    const movement = await this.prisma.stockMovement.findUnique({
      where: { uuid, deletedAt: null },
    });
    return movement
      ? new StockMovementEntity({
          ...movement,
          reason: movement.reason ?? undefined,
          type: movement.type as 'IN' | 'OUT',
        })
      : null;
  }

  async delete(uuid: string): Promise<void> {
    await this.prisma.stockMovement.update({
      where: { uuid },
      data: { deletedAt: new Date() },
    });
  }
}
