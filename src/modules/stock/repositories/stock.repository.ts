import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { StockMovementEntity } from '../entities/stock-movement.entity';

@Injectable()
export class StockRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    productId: bigint;
    type: 'IN' | 'OUT';
    quantity: number;
    reason?: string;
  }): Promise<StockMovementEntity> {
    const movement = await this.prisma.stockMovement.create({
      data,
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
      (movement) =>
        new StockMovementEntity({
          ...movement,
          reason: movement.reason ?? undefined,
          type: movement.type as 'IN' | 'OUT',
        }),
    );
  }

  async findAll(): Promise<StockMovementEntity[]> {
    const movements = await this.prisma.stockMovement.findMany({
      where: { deletedAt: null },
    });
    return movements.map(
      (movement) =>
        new StockMovementEntity({
          ...movement,
          reason: movement.reason ?? undefined,
          type: movement.type as 'IN' | 'OUT',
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
