import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import {
  SaleEntity,
  SaleItemEntity,
  SalePaymentEntity,
} from '../entities/sale.entity';
import { CustomerEntity } from '../../customers/entities/customer.entity';
import { UserEntity } from '../../users/entities/user.entity';
import { CashierSessionEntity } from '../../cashier/entities/cashier-session.entity';
import { ProductEntity } from '../../products/entities/product.entity';

@Injectable()
export class SaleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    customerId: bigint | null;
    userId: bigint;
    cashierSessionId: bigint;
    items: { productId: bigint; quantity: number; price: number }[];
    payments: { method: string; amount: number; installments?: number }[];
    totalValue: number;
  }): Promise<SaleEntity> {
    const sale = await this.prisma.sale.create({
      data: {
        totalValue: data.totalValue,
        status: 'OPEN',
        customerId: data.customerId,
        userId: data.userId,
        cashierSessionId: data.cashierSessionId,
        items: {
          create: data.items.map((saleItem) => ({
            productId: saleItem.productId,
            quantity: saleItem.quantity,
            price: saleItem.price,
          })),
        },
        payments: {
          create: data.payments.map((salePayment) => ({
            method: salePayment.method,
            amount: salePayment.amount,
            installments: salePayment.installments,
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
      status: sale.status as 'OPEN' | 'PAID' | 'CANCELED',
      customer: sale.customerId
        ? new CustomerEntity({ id: sale.customerId })
        : undefined,
      user: new UserEntity({ id: sale.userId }),
      cashierSession: new CashierSessionEntity({ id: sale.cashierSessionId }),
      items: sale.items.map(
        (saleItem) =>
          new SaleItemEntity({
            ...saleItem,
            product: new ProductEntity({ id: saleItem.productId }),
          }),
      ),
      payments: sale.payments.map(
        (salePayment) =>
          new SalePaymentEntity({
            ...salePayment,
            installments: salePayment.installments ?? undefined,
            method: salePayment.method as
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
      (sale) =>
        new SaleEntity({
          ...sale,
          status: sale.status as 'OPEN' | 'PAID' | 'CANCELED',
          customer: sale.customerId
            ? new CustomerEntity({ id: sale.customerId })
            : undefined,
          user: new UserEntity({ id: sale.userId }),
          cashierSession: new CashierSessionEntity({
            id: sale.cashierSessionId,
          }),
          items: sale.items.map(
            (saleItem) =>
              new SaleItemEntity({
                ...saleItem,
                product: new ProductEntity({ id: saleItem.productId }),
              }),
          ),
          payments: sale.payments.map(
            (salePayment) =>
              new SalePaymentEntity({
                ...salePayment,
                installments: salePayment.installments ?? undefined,
                method: salePayment.method as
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
      include: { items: { include: { product: true } }, payments: true },
    });
    if (!sale) return null;
    return new SaleEntity({
      ...sale,
      status: sale.status as 'OPEN' | 'PAID' | 'CANCELED',
      customer: sale.customerId
        ? new CustomerEntity({ id: sale.customerId })
        : undefined,
      user: new UserEntity({ id: sale.userId }),
      cashierSession: new CashierSessionEntity({ id: sale.cashierSessionId }),
      items: sale.items.map(
        (saleItem) =>
          new SaleItemEntity({
            ...saleItem,
            product: new ProductEntity({
              ...saleItem.product,
              status: saleItem.product.status as 'ACTIVE' | 'INACTIVE',
            }),
          }),
      ),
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
    });
  }

  async delete(uuid: string): Promise<void> {
    await this.prisma.sale.update({
      where: { uuid },
      data: { deletedAt: new Date(), status: 'CANCELED' },
    });
  }
}
