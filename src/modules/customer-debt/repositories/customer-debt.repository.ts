import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { CustomerDebtEntity } from '../entities/customer-debt.entity';
import { CustomerDebtInstallmentEntity } from '../entities/customer-debt-installment.entity';
import { CustomerEntity } from '../../customers/entities/customer.entity';

interface CreateCustomerDebtData {
  saleId: bigint;
  customerId: bigint;
  customerLicenseId: bigint;
  totalAmount: number;
  installmentsCount: number;
  installments: {
    installmentNumber: number;
    amount: number;
    dueDate: Date;
  }[];
}

@Injectable()
export class CustomerDebtRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCustomerDebtData): Promise<CustomerDebtEntity> {
    const debt = await this.prisma.customerDebt.create({
      data: {
        saleId: data.saleId,
        customerId: data.customerId,
        customerLicenseId: data.customerLicenseId,
        totalAmount: data.totalAmount,
        paidAmount: 0,
        installmentsCount: data.installmentsCount,
        status: 'PENDING',
        installments: {
          create: data.installments.map((installment) => ({
            installmentNumber: installment.installmentNumber,
            amount: installment.amount,
            dueDate: installment.dueDate,
            status: 'PENDING',
          })),
        },
      },
      include: {
        installments: { where: { deletedAt: null } },
        customer: true,
      },
    });

    return this.mapToEntity(debt);
  }

  async findAllPaginated(
    skip: number,
    take: number,
    customerLicenseId: bigint,
    search?: string,
  ): Promise<CustomerDebtEntity[]> {
    const whereClause: any = {
      customerLicenseId,
      deletedAt: null,
    };

    if (search) {
      whereClause.OR = [
        { uuid: { contains: search, mode: 'insensitive' } },
        { status: { contains: search, mode: 'insensitive' } },
        { customer: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const debts = await this.prisma.customerDebt.findMany({
      where: whereClause,
      skip,
      take,
      include: {
        installments: {
          where: { deletedAt: null },
          orderBy: { installmentNumber: 'asc' },
        },
        customer: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return debts.map((debt) => this.mapToEntity(debt));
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
        { customer: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    return this.prisma.customerDebt.count({ where: whereClause });
  }

  async findByUuid(
    uuid: string,
    customerLicenseId: bigint,
  ): Promise<CustomerDebtEntity | null> {
    const debt = await this.prisma.customerDebt.findFirst({
      where: {
        uuid,
        customerLicenseId,
        deletedAt: null,
      },
      include: {
        installments: {
          where: { deletedAt: null },
          orderBy: { installmentNumber: 'asc' },
        },
        customer: true,
      },
    });

    if (!debt) return null;
    return this.mapToEntity(debt);
  }

  async findInstallmentByUuid(
    installmentUuid: string,
    customerLicenseId: bigint,
  ): Promise<{
    installment: CustomerDebtInstallmentEntity;
    debt: CustomerDebtEntity;
  } | null> {
    const installment = await this.prisma.customerDebtInstallment.findFirst({
      where: { uuid: installmentUuid, deletedAt: null },
      include: {
        customerDebt: {
          include: {
            customer: true,
            installments: {
              where: { deletedAt: null },
              orderBy: { installmentNumber: 'asc' },
            },
          },
        },
      },
    });

    if (
      !installment ||
      installment.customerDebt.customerLicenseId !== customerLicenseId
    ) {
      return null;
    }

    return {
      installment: new CustomerDebtInstallmentEntity({
        ...installment,
        paidAt: installment.paidAt ?? undefined,
        status: installment.status as 'PENDING' | 'PAID' | 'OVERDUE',
      }),
      debt: this.mapToEntity(installment.customerDebt),
    };
  }

  async payInstallment(
    installmentId: bigint,
    debtId: bigint,
    installmentAmount: number,
  ): Promise<CustomerDebtEntity> {
    return this.prisma.$transaction(async (transaction) => {
      await transaction.customerDebtInstallment.update({
        where: { id: installmentId },
        data: { status: 'PAID', paidAt: new Date() },
      });

      await transaction.customerDebt.update({
        where: { id: debtId },
        data: {
          paidAmount: { increment: installmentAmount },
        },
      });

      const debt = await transaction.customerDebt.findUnique({
        where: { id: debtId },
        include: {
          installments: {
            where: { deletedAt: null },
            orderBy: { installmentNumber: 'asc' },
          },
          customer: true,
        },
      });

      const allPaid = debt!.installments.every(
        (installment) => installment.status === 'PAID',
      );
      const newStatus = allPaid ? 'PAID' : 'PARTIALLY_PAID';

      await transaction.customerDebt.update({
        where: { id: debtId },
        data: { status: newStatus },
      });

      const updatedDebt = await transaction.customerDebt.findUnique({
        where: { id: debtId },
        include: {
          installments: {
            where: { deletedAt: null },
            orderBy: { installmentNumber: 'asc' },
          },
          customer: true,
        },
      });

      return this.mapToEntity(updatedDebt!);
    });
  }

  private mapToEntity(debt: any): CustomerDebtEntity {
    return new CustomerDebtEntity({
      ...debt,
      status: debt.status as 'PENDING' | 'PARTIALLY_PAID' | 'PAID',
      customer: debt.customer ? new CustomerEntity(debt.customer) : undefined,
      installments: debt.installments?.map(
        (installment: any) =>
          new CustomerDebtInstallmentEntity({
            ...installment,
            paidAt: installment.paidAt ?? undefined,
            status: installment.status as 'PENDING' | 'PAID' | 'OVERDUE',
          }),
      ),
    });
  }
}
