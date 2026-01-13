import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import {
  SaleEntity,
  SaleItemEntity,
  SalePaymentEntity,
} from '../entities/sale.entity';
import { generateUuidV7 } from '../../../common/utils/uuid.util';

@Injectable()
export class SaleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    customerUuid: string | null;
    userUuid: string;
    cashierSessionUuid: string;
    items: { productUuid: string; quantity: number; price: number }[];
    payments: { method: string; amount: number; installments?: number }[];
    totalValue: number;
  }): Promise<SaleEntity> {
    const sale = await this.prisma.sale.create({
      data: {
        uuid: generateUuidV7(),
        totalValue: data.totalValue,
        status: 'OPEN',
        customer: data.customerUuid
          ? { connect: { uuid: data.customerUuid } }
          : undefined,
        user: { connect: { uuid: data.userUuid } },
        cashierSession: { connect: { uuid: data.cashierSessionUuid } },
        items: {
          create: data.items.map((item) => ({
            uuid: generateUuidV7(),
            product: { connect: { uuid: item.productUuid } },
            quantity: item.quantity,
            price: item.price,
          })),
        },
        payments: {
          create: data.payments.map((payment) => ({
            uuid: generateUuidV7(),
            method: payment.method,
            amount: payment.amount,
            installments: payment.installments,
          })),
        },
      },
      include: {
        items: true,
        payments: true,
      },
    });

    return new SaleEntity({
      ...sale,
      customerId: sale.customerId ?? undefined,
      status: sale.status as 'OPEN' | 'PAID' | 'CANCELED',
      items: sale.items.map((i) => new SaleItemEntity(i)),
      payments: sale.payments.map(
        (p) =>
          new SalePaymentEntity({
            ...p,
            installments: p.installments ?? undefined,
            method: p.method as
              | 'CASH'
              | 'CREDIT_CARD'
              | 'DEBIT_CARD'
              | 'PIX'
              | 'TERM',
          }),
      ),
    });
  }

  async findAll(): Promise<SaleEntity[]> {
    const sales = await this.prisma.sale.findMany({
      where: { deletedAt: null },
      include: { items: true, payments: true },
      orderBy: { createdAt: 'desc' },
    });
    return sales.map(
      (s) =>
        new SaleEntity({
          ...s,
          customerId: s.customerId ?? undefined,
          status: s.status as 'OPEN' | 'PAID' | 'CANCELED',
          items: s.items.map((i) => new SaleItemEntity(i)),
          payments: s.payments.map(
            (p) =>
              new SalePaymentEntity({
                ...p,
                installments: p.installments ?? undefined,
                method: p.method as
                  | 'CASH'
                  | 'CREDIT_CARD'
                  | 'DEBIT_CARD'
                  | 'PIX'
                  | 'TERM',
              }),
          ),
        }),
    );
  }

  async findByUuid(uuid: string): Promise<SaleEntity | null> {
    const sale = await this.prisma.sale.findUnique({
      where: { uuid, deletedAt: null },
      include: { items: true, payments: true },
    });
    if (!sale) return null;
    return new SaleEntity({
      ...sale,
      customerId: sale.customerId ?? undefined,
      status: sale.status as 'OPEN' | 'PAID' | 'CANCELED',
      items: sale.items.map((i) => new SaleItemEntity(i)),
      payments: sale.payments.map(
        (p) =>
          new SalePaymentEntity({
            ...p,
            installments: p.installments ?? undefined,
            method: p.method as
              | 'CASH'
              | 'CREDIT_CARD'
              | 'DEBIT_CARD'
              | 'PIX'
              | 'TERM',
          }),
      ),
    });
  }

  async delete(uuid: string): Promise<void> {
    await this.prisma.sale.update({
      where: { uuid },
      data: { deletedAt: new Date(), status: 'CANCELED' },
    });
  }
}
