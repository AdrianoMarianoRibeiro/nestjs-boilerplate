import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { StockMovementEntity } from '../entities/stock-movement.entity';

interface CreateStockMovementData {
  productId: bigint;
  type: 'IN' | 'OUT';
  quantity: number;
  reason?: string;
  customerLicenseUuid: string;
}

@Injectable()
export class StockRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateStockMovementData): Promise<StockMovementEntity> {
    const { customerLicenseUuid, ...movementData } = data;

    // Find the customer license by UUID to get the ID
    const customerLicense = await this.prisma.customerLicense.findUnique({
      where: { uuid: customerLicenseUuid },
    });

    if (!customerLicense) {
      throw new Error('Customer License not found');
    }

    const movement = await this.prisma.stockMovement.create({
      data: {
        ...movementData,
        customerLicenseId: customerLicense.id,
      },
    });
    return new StockMovementEntity({
      ...movement,
      reason: movement.reason ?? undefined,
      type: movement.type as 'IN' | 'OUT',
    });
  }

  async findByProductUuid(
    productUuid: string,
    customerLicenseUuid: string,
  ): Promise<StockMovementEntity[]> {
    const movements = await this.prisma.stockMovement.findMany({
      where: {
        product: {
          uuid: productUuid,
          customerLicense: {
            uuid: customerLicenseUuid,
          },
        },
        customerLicense: {
          uuid: customerLicenseUuid,
        },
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

  async findAll(customerLicenseUuid: string): Promise<StockMovementEntity[]> {
    const movements = await this.prisma.stockMovement.findMany({
      where: {
        customerLicense: {
          uuid: customerLicenseUuid,
        },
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

  async findByUuid(
    uuid: string,
    customerLicenseUuid: string,
  ): Promise<StockMovementEntity | null> {
    const movement = await this.prisma.stockMovement.findFirst({
      where: {
        uuid,
        customerLicense: {
          uuid: customerLicenseUuid,
        },
        deletedAt: null,
      },
    });
    return movement
      ? new StockMovementEntity({
          ...movement,
          reason: movement.reason ?? undefined,
          type: movement.type as 'IN' | 'OUT',
        })
      : null;
  }

  async delete(uuid: string, customerLicenseUuid: string): Promise<void> {
    // First verify the movement belongs to the customer license
    const movement = await this.findByUuid(uuid, customerLicenseUuid);

    if (!movement) {
      throw new Error(
        'Stock movement not found or does not belong to customer license',
      );
    }

    await this.prisma.stockMovement.update({
      where: { uuid },
      data: { deletedAt: new Date() },
    });
  }
}
