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
import { CustomerDebtEntity } from '../../customer-debt/entities/customer-debt.entity';
import { CustomerDebtInstallmentEntity } from '../../customer-debt/entities/customer-debt-installment.entity';

interface CreateSaleData {
  customerId: bigint | null;
  userId: bigint;
  cashierSessionId: bigint;
  items: { productId: bigint; quantity: number; price: number }[];
  payments: { method: string; amount: number; installments?: number }[];
  totalValue: number;
  customerLicenseId: bigint;
}

@Injectable()
export class SaleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateSaleData): Promise<SaleEntity> {
    const sale = await this.prisma.sale.create({
      data: {
        totalValue: data.totalValue,
        status: 'OPEN',
        customerId: data.customerId,
        userId: data.userId,
        cashierSessionId: data.cashierSessionId,
        customerLicenseId: data.customerLicenseId,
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

  async findAll(customerLicenseId: bigint): Promise<SaleEntity[]> {
    const sales = await this.prisma.sale.findMany({
      where: {
        customerLicenseId,
        deletedAt: null,
      },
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

  async findAllPaginated(
    skip: number,
    take: number,
    customerLicenseId: bigint,
    search?: string,
  ): Promise<SaleEntity[]> {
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

    const sales = await this.prisma.sale.findMany({
      where: whereClause,
      skip,
      take,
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

    return await this.prisma.sale.count({
      where: whereClause,
    });
  }

  async findByUuid(
    uuid: string,
    customerLicenseId: bigint,
  ): Promise<SaleEntity | null> {
    const sale = await this.prisma.sale.findFirst({
      where: {
        uuid,
        customerLicenseId,
        deletedAt: null,
      },
      include: {
        items: { include: { product: true } },
        payments: true,
        debt: {
          include: {
            installments: {
              where: { deletedAt: null },
              orderBy: { installmentNumber: 'asc' },
            },
            customer: true,
          },
        },
        customer: { select: { name: true } },
        user: { select: { name: true } },
      },
    });
    if (!sale) return null;
    return new SaleEntity({
      ...sale,
      status: sale.status as 'OPEN' | 'PAID' | 'CANCELED',
      customer: sale.customerId
        ? new CustomerEntity({ id: sale.customerId, name: (sale as any).customer?.name })
        : undefined,
      user: new UserEntity({ id: sale.userId, name: (sale as any).user?.name }),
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
      debt: sale.debt
        ? new CustomerDebtEntity({
            ...sale.debt,
            status: sale.debt.status as 'PENDING' | 'PARTIALLY_PAID' | 'PAID',
            customer: sale.debt.customer
              ? new CustomerEntity({
                  ...sale.debt.customer,
                  phone: sale.debt.customer.phone ?? undefined,
                  cpf: sale.debt.customer.cpf ?? undefined,
                  address: sale.debt.customer.address ?? undefined,
                })
              : undefined,
            installments: sale.debt.installments?.map(
              (installment) =>
                new CustomerDebtInstallmentEntity({
                  ...installment,
                  paidAt: installment.paidAt ?? undefined,
                  status: installment.status as 'PENDING' | 'PAID' | 'OVERDUE',
                }),
            ),
          })
        : undefined,
    });
  }

  async delete(uuid: string, customerLicenseId: bigint): Promise<void> {
    await this.prisma.sale.updateMany({
      where: {
        uuid,
        customerLicenseId,
      },
      data: { deletedAt: new Date(), status: 'CANCELED' },
    });
  }
}
