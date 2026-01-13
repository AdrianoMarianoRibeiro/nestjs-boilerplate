import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
import { generateUuidV7 } from '../../../common/utils/uuid.util';

@Injectable()
export class CashierRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    userUuid: string;
    openingBalance: number;
  }): Promise<CashierSessionEntity> {
    const session = await this.prisma.cashierSession.create({
      data: {
        user: { connect: { uuid: data.userUuid } },
        openingBalance: data.openingBalance,
        status: 'OPEN',
        uuid: generateUuidV7(),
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
    userUuid: string,
  ): Promise<CashierSessionEntity | null> {
    const session = await this.prisma.cashierSession.findFirst({
      where: {
        user: { uuid: userUuid },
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
