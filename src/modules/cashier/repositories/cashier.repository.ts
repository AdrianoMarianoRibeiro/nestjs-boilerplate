import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';

interface CreateCashierSessionData {
  userId: bigint;
  openingBalance: number;
  customerLicenseUuid: string;
}

@Injectable()
export class CashierRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCashierSessionData): Promise<CashierSessionEntity> {
    const { customerLicenseUuid, ...sessionData } = data;

    // Find the customer license by UUID to get the ID
    const customerLicense = await this.prisma.customerLicense.findUnique({
      where: { uuid: customerLicenseUuid },
    });

    if (!customerLicense) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: 404,
        data: `Licença de cliente com UUID ${customerLicenseUuid} não encontrada`,
      });
    }

    const session = await this.prisma.cashierSession.create({
      data: {
        ...sessionData,
        customerLicenseId: customerLicense.id,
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
    customerLicenseId: bigint,
  ): Promise<CashierSessionEntity | null> {
    const session = await this.prisma.cashierSession.findFirst({
      where: {
        user: { uuid: userUuid },
        customerLicenseId,
        closedAt: null,
        deletedAt: null,
      },
      include: { user: true },
    });
    return session
      ? new CashierSessionEntity({
          ...session,
          user: session.user
            ? {
                ...session.user,
                customerLicenseUuid: null,
              }
            : undefined,
          closingBalance: session.closingBalance ?? undefined,
          closedAt: session.closedAt ?? undefined,
          status: session.status as 'OPEN' | 'CLOSED',
        })
      : null;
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

    // Fetch the updated session
    const updatedSession = await this.prisma.cashierSession.findFirst({
      where: { uuid, customerLicenseId, deletedAt: null },
    });

    if (!updatedSession) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: 404,
        data: `Sessão de caixa com UUID ${uuid} não encontrada após atualização`,
      });
    }

    return new CashierSessionEntity({
      ...updatedSession,
      closingBalance: updatedSession.closingBalance ?? undefined,
      closedAt: updatedSession.closedAt ?? undefined,
      status: updatedSession.status as 'OPEN' | 'CLOSED',
    });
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
}
