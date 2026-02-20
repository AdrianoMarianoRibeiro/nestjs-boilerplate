import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
import { UserEntity } from '../../users/entities/user.entity';
import {
  SaleEntity,
  SalePaymentEntity,
} from '../../sales/entities/sale.entity';
import { CashierMovementEntity } from '../entities/cashier-movement.entity';

interface CreateCashierSessionData {
  userId: bigint;
  openingBalance: number;
  customerLicenseId: bigint;
}

@Injectable()
export class CashierRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCashierSessionData): Promise<CashierSessionEntity> {
    const session = await this.prisma.cashierSession.create({
      data: {
        userId: data.userId,
        openingBalance: data.openingBalance,
        customerLicenseId: data.customerLicenseId,
        status: 'OPEN',
      },
      include: { user: true },
    });

    return this.mapToEntity(session);
  }

  async findActiveSession(
    userId: bigint,
    customerLicenseId: bigint,
  ): Promise<CashierSessionEntity | null> {
    const session = await this.prisma.cashierSession.findFirst({
      where: {
        userId,
        customerLicenseId,
        closedAt: null,
        deletedAt: null,
      },
    });

    return session ? this.mapToEntity(session) : null;
  }

  async findByUuid(
    uuid: string,
    customerLicenseId: bigint,
  ): Promise<CashierSessionEntity | null> {
    const session = await this.prisma.cashierSession.findFirst({
      where: {
        uuid,
        customerLicenseId,
        deletedAt: null,
      },
      include: { user: true },
    });

    return session ? this.mapToEntity(session) : null;
  }

  async findByUuidWithSales(
    uuid: string,
    customerLicenseId: bigint,
  ): Promise<CashierSessionEntity | null> {
    const session = await this.prisma.cashierSession.findFirst({
      where: {
        uuid,
        customerLicenseId,
        deletedAt: null,
      },
      include: {
        user: true,
        sales: {
          where: { deletedAt: null },
          include: {
            payments: { where: { deletedAt: null } },
          },
        },
        movements: { where: { deletedAt: null } },
      },
    });

    if (!session) return null;

    return new CashierSessionEntity({
      ...session,
      closingBalance: session.closingBalance ?? undefined,
      closedAt: session.closedAt ?? undefined,
      status: session.status as 'OPEN' | 'CLOSED',
      user: session.user
        ? new UserEntity({
            ...session.user,
            customerLicenseUuid: null,
          })
        : undefined,
      sales: session.sales.map(
        (sale) =>
          new SaleEntity({
            ...sale,
            status: sale.status as 'OPEN' | 'PAID' | 'CANCELED',
            payments: sale.payments.map(
              (payment) =>
                new SalePaymentEntity({
                  ...payment,
                  installments: payment.installments ?? undefined,
                  method: payment.method as
                    | 'CASH'
                    | 'CREDIT_CARD'
                    | 'DEBIT_CARD'
                    | 'PIX'
                    | 'TERM',
                }),
            ),
          }),
      ),
      movements: session.movements.map(
        (movement) =>
          new CashierMovementEntity({
            ...movement,
            type: movement.type as 'BLEED' | 'SUPPLY',
          }),
      ),
    });
  }

  async findAllPaginated(
    skip: number,
    take: number,
    customerLicenseId: bigint,
    search?: string,
  ): Promise<CashierSessionEntity[]> {
    const whereClause: any = {
      customerLicenseId,
      deletedAt: null,
    };

    if (search) {
      whereClause.OR = [
        { uuid: { contains: search, mode: 'insensitive' } },
        { status: { contains: search, mode: 'insensitive' } },
      ];
    }

    const sessions = await this.prisma.cashierSession.findMany({
      where: whereClause,
      skip,
      take,
      include: { user: true },
      orderBy: { openedAt: 'desc' },
    });

    return sessions.map((session) => this.mapToEntity(session));
  }

  async count(customerLicenseId: bigint, search?: string): Promise<number> {
    const whereClause: any = {
      customerLicenseId,
      deletedAt: null,
    };

    if (search) {
      whereClause.OR = [
        { uuid: { contains: search, mode: 'insensitive' } },
        { status: { contains: search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.cashierSession.count({ where: whereClause });
  }

  async update(
    uuid: string,
    customerLicenseId: bigint,
    data: Partial<CashierSessionEntity>,
  ): Promise<CashierSessionEntity> {
    await this.prisma.cashierSession.updateMany({
      where: {
        uuid,
        customerLicenseId,
        deletedAt: null,
      },
      data: {
        openingBalance: data.openingBalance,
        closingBalance: data.closingBalance,
        closedAt: data.closedAt,
        status: data.status,
      },
    });

    const updatedSession = await this.prisma.cashierSession.findFirst({
      where: { uuid, customerLicenseId, deletedAt: null },
      include: { user: true },
    });

    return this.mapToEntity(updatedSession!);
  }

  async delete(uuid: string, customerLicenseId: bigint): Promise<void> {
    await this.prisma.cashierSession.updateMany({
      where: {
        uuid,
        customerLicenseId,
        deletedAt: null,
      },
      data: { deletedAt: new Date() },
    });
  }

  private mapToEntity(session: any): CashierSessionEntity {
    return new CashierSessionEntity({
      ...session,
      closingBalance: session.closingBalance ?? undefined,
      closedAt: session.closedAt ?? undefined,
      status: session.status as 'OPEN' | 'CLOSED',
      user: session.user
        ? new UserEntity({
            ...session.user,
            customerLicenseUuid: null,
          })
        : undefined,
    });
  }
}
