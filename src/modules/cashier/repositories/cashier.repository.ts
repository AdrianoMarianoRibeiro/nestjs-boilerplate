import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { CashierSessionEntity } from '../entities/cashier-session.entity';

@Injectable()
export class CashierRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    userId: bigint;
    openingBalance: number;
  }): Promise<CashierSessionEntity> {
    const session = await this.prisma.cashierSession.create({
      data: {
        userId: data.userId,
        openingBalance: data.openingBalance,
        status: 'OPEN',
      },
    });
    return new CashierSessionEntity({
      ...session,
      closingBalance: session.closingBalance ?? undefined,
      closedAt: session.closedAt ?? undefined,
      status: session.status as 'OPEN' | 'CLOSED',
    });
  }

  async findActiveSession(
    userId: bigint,
  ): Promise<CashierSessionEntity | null> {
    const session = await this.prisma.cashierSession.findFirst({
      where: {
        userId,
        closedAt: null,
        deletedAt: null,
      },
    });
    return session
      ? new CashierSessionEntity({
          ...session,
          closingBalance: session.closingBalance ?? undefined,
          closedAt: session.closedAt ?? undefined,
          status: session.status as 'OPEN' | 'CLOSED',
        })
      : null;
  }

  async findActiveSessionByUserUuid(
    userUuid: string,
  ): Promise<CashierSessionEntity | null> {
    const session = await this.prisma.cashierSession.findFirst({
      where: {
        user: { uuid: userUuid },
        closedAt: null,
        deletedAt: null,
      },
      include: { user: true },
    });
    return session
      ? new CashierSessionEntity({
          ...session,
          closingBalance: session.closingBalance ?? undefined,
          closedAt: session.closedAt ?? undefined,
          status: session.status as 'OPEN' | 'CLOSED',
        })
      : null;
  }

  async update(
    uuid: string,
    data: Partial<CashierSessionEntity>,
  ): Promise<CashierSessionEntity> {
    const session = await this.prisma.cashierSession.update({
      where: { uuid, deletedAt: null },
      data: {
        openingBalance: data.openingBalance,
        closingBalance: data.closingBalance,
        closedAt: data.closedAt,
        status: data.status,
      },
    });
    return new CashierSessionEntity({
      ...session,
      closingBalance: session.closingBalance ?? undefined,
      closedAt: session.closedAt ?? undefined,
      status: session.status as 'OPEN' | 'CLOSED',
    });
  }

  async findByUuid(uuid: string): Promise<CashierSessionEntity | null> {
    const session = await this.prisma.cashierSession.findUnique({
      where: { uuid, deletedAt: null },
    });
    return session
      ? new CashierSessionEntity({
          ...session,
          closingBalance: session.closingBalance ?? undefined,
          closedAt: session.closedAt ?? undefined,
          status: session.status as 'OPEN' | 'CLOSED',
        })
      : null;
  }

  async delete(uuid: string): Promise<void> {
    await this.prisma.cashierSession.update({
      where: { uuid },
      data: { deletedAt: new Date() },
    });
  }
}
