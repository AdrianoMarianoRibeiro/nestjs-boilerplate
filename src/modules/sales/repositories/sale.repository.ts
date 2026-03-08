import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import {
  SaleEntity,
  SaleItemEntity,
  SalePaymentEntity,
  SaleStatus,
} from '../entities/sale.entity';
import { CustomerEntity } from '../../customers/entities/customer.entity';
import { UserEntity } from '../../users/entities/user.entity';
import { CashierSessionEntity } from '../../cashier/entities/cashier-session.entity';
import { ProductEntity } from '../../products/entities/product.entity';
import { CustomerDebtEntity } from '../../customer-debt/entities/customer-debt.entity';
import { CustomerDebtInstallmentEntity } from '../../customer-debt/entities/customer-debt-installment.entity';

type PaymentMethod = 'CASH' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'PIX' | 'TERM';

interface CreateSaleData {
  customerId: bigint | null;
  userId: bigint;
  cashierSessionId: bigint;
  items: { productId: bigint; quantity: number; price: number }[];
  payments: { method: string; amount: number; installments?: number }[];
  totalValue: number;
  discount: number;
  customerLicenseId: bigint;
}

@Injectable()
export class SaleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateSaleData): Promise<SaleEntity> {
    const sale = await this.prisma.sale.create({
      data: {
        totalValue: data.totalValue,
        discount: data.discount,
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
        items: {
          include: {
            product: true,
          },
        },
        payments: true,
      },
    });

    return new SaleEntity({
      ...sale,
      status: sale.status as SaleStatus,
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
        (salePayment) =>
          new SalePaymentEntity({
            ...salePayment,
            installments: salePayment.installments ?? undefined,
            method: salePayment.method as PaymentMethod,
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
          status: sale.status as SaleStatus,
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
                method: salePayment.method as PaymentMethod,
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
      const normalizedSearch = search.trim();
      const upperSearch = normalizedSearch.toUpperCase();

      const orConditions: any[] = [
        { uuid: { contains: normalizedSearch, mode: 'insensitive' } },
      ];

      const allowedStatuses: SaleStatus[] = ['OPEN', 'PAID', 'CANCELED'];
      const matchingStatuses = allowedStatuses.filter((status) =>
        status.includes(upperSearch),
      );

      if (matchingStatuses.length > 0) {
        orConditions.push({ status: { in: matchingStatuses } });
      }

      whereClause.OR = orConditions;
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
          status: sale.status as SaleStatus,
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
      const normalizedSearch = search.trim();
      const upperSearch = normalizedSearch.toUpperCase();

      const orConditions: any[] = [
        { uuid: { contains: normalizedSearch, mode: 'insensitive' } },
      ];

      const allowedStatuses: SaleStatus[] = ['OPEN', 'PAID', 'CANCELED'];
      const matchingStatuses = allowedStatuses.filter((status) =>
        status.includes(upperSearch),
      );

      if (matchingStatuses.length > 0) {
        orConditions.push({ status: { in: matchingStatuses } });
      }

      whereClause.OR = orConditions;
    }

    return await this.prisma.sale.count({
      where: whereClause,
    });
  }

  async findAllByPeriodPaginated(
    skip: number,
    take: number,
    customerLicenseId: bigint,
    startDate?: Date,
    endDate?: Date,
    search?: string,
  ): Promise<SaleEntity[]> {
    const whereClause: any = {
      customerLicenseId,
      deletedAt: null,
    };

    if (startDate || endDate) {
      whereClause.createdAt = {};
      if (startDate) {
        whereClause.createdAt.gte = startDate;
      }
      if (endDate) {
        whereClause.createdAt.lte = endDate;
      }
    }

    if (search) {
      const normalizedSearch = search.trim();
      const upperSearch = normalizedSearch.toUpperCase();

      const orConditions: any[] = [
        { uuid: { contains: normalizedSearch, mode: 'insensitive' } },
      ];

      const allowedStatuses: SaleStatus[] = ['OPEN', 'PAID', 'CANCELED'];
      const matchingStatuses = allowedStatuses.filter((status) =>
        status.includes(upperSearch),
      );

      if (matchingStatuses.length > 0) {
        orConditions.push({ status: { in: matchingStatuses } });
      }

      whereClause.OR = orConditions;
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

  async countByPeriod(
    customerLicenseId: bigint,
    startDate?: Date,
    endDate?: Date,
    search?: string,
  ): Promise<number> {
    const whereClause: any = {
      customerLicenseId,
      deletedAt: null,
    };

    if (startDate || endDate) {
      whereClause.createdAt = {};
      if (startDate) {
        whereClause.createdAt.gte = startDate;
      }
      if (endDate) {
        whereClause.createdAt.lte = endDate;
      }
    }

    if (search) {
      const normalizedSearch = search.trim();
      const upperSearch = normalizedSearch.toUpperCase();

      const orConditions: any[] = [
        { uuid: { contains: normalizedSearch, mode: 'insensitive' } },
      ];

      const allowedStatuses: SaleStatus[] = ['OPEN', 'PAID', 'CANCELED'];
      const matchingStatuses = allowedStatuses.filter((status) =>
        status.includes(upperSearch),
      );

      if (matchingStatuses.length > 0) {
        orConditions.push({ status: { in: matchingStatuses } });
      }

      whereClause.OR = orConditions;
    }

    return this.prisma.sale.count({ where: whereClause });
  }

  /**
   * Vendas em período para relatório (com user e payments para agregação).
   * Filtros opcionais: userId, paymentMethod (vendas que tenham ao menos um pagamento com esse método).
   */
  async findForReport(
    customerLicenseId: bigint,
    startDate?: Date,
    endDate?: Date,
    userId?: bigint,
    paymentMethod?: string,
  ): Promise<SaleEntity[]> {
    const whereClause: any = {
      customerLicenseId,
      deletedAt: null,
      status: 'PAID',
    };

    if (startDate || endDate) {
      whereClause.createdAt = {};
      if (startDate) whereClause.createdAt.gte = startDate;
      if (endDate) whereClause.createdAt.lte = endDate;
    }

    if (userId) {
      whereClause.userId = userId;
    }

    if (paymentMethod) {
      whereClause.payments = {
        some: { method: paymentMethod, deletedAt: null },
      };
    }

    const sales = await this.prisma.sale.findMany({
      where: whereClause,
      include: {
        items: true,
        payments: { where: { deletedAt: null } },
        user: { select: { id: true, uuid: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return sales.map(
      (sale) =>
        new SaleEntity({
          ...sale,
          status: sale.status as SaleStatus,
          customer: sale.customerId
            ? new CustomerEntity({ id: sale.customerId })
            : undefined,
          user: new UserEntity({
            id: sale.userId,
            uuid: (sale as any).user?.uuid,
            name: (sale as any).user?.name,
          }),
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
                method: salePayment.method as PaymentMethod,
              }),
          ),
        }),
    );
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
      status: sale.status as SaleStatus,
      customer: sale.customerId
        ? new CustomerEntity({
            id: sale.customerId,
            name: (sale as any).customer?.name,
          })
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
            method: payment.method as PaymentMethod,
          }),
      ),
      debt: sale.debt
        ? new CustomerDebtEntity({
            ...sale.debt,
            status: sale.debt.status as 'PENDING' | 'PARTIAL' | 'PAID',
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
