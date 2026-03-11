import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { CustomerEntity } from '../../customers/entities/customer.entity';
import { CustomerDebtInstallmentEntity } from '../entities/customer-debt-installment.entity';
import { CustomerDebtEntity } from '../entities/customer-debt.entity';

interface CreateCustomerDebtData {
  saleId?: bigint | null;
  description?: string | null;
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
    const createData: Record<string, unknown> = {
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
    };
    if (data.saleId != null) createData.saleId = data.saleId;
    if (data.description != null) createData.description = data.description;

    const debt = await this.prisma.customerDebt.create({
      data: createData as any,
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

  /**
   * Retorna todas as dívidas de um license (sem paginação) para cenários de
   * listagens customizadas, como o painel de Contas a Receber.
   */
  async findAllByCustomerLicense(
    customerLicenseId: bigint,
    options?: {
      search?: string;
      status?: 'PENDING' | 'PARTIAL' | 'PAID';
      customerName?: string;
      startDate?: Date;
      endDate?: Date;
    },
  ): Promise<CustomerDebtEntity[]> {
    const whereClause: any = {
      customerLicenseId,
      deletedAt: null,
    };

    if (options?.status) {
      whereClause.status = options.status;
    }

    if (options?.customerName) {
      whereClause.customer = {
        ...(whereClause.customer ?? {}),
        name: {
          contains: options.customerName,
          mode: 'insensitive',
        },
      };
    }

    if (options?.startDate || options?.endDate) {
      const createdAtFilter: any = {};
      if (options.startDate) {
        createdAtFilter.gte = options.startDate;
      }
      if (options.endDate) {
        createdAtFilter.lte = options.endDate;
      }

      whereClause.createdAt = createdAtFilter;
    }

    if (options?.search) {
      whereClause.customer = {
        ...(whereClause.customer ?? {}),
        name: {
          contains: options.search,
          mode: 'insensitive',
        },
      };
    }

    const debts = await this.prisma.customerDebt.findMany({
      where: whereClause,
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

  async registerCustomPayment(
    debtUuid: string,
    customerLicenseId: bigint,
    amount: number,
  ): Promise<CustomerDebtEntity | null> {
    const debt = await this.prisma.customerDebt.findFirst({
      where: {
        uuid: debtUuid,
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

    const remaining = debt.totalAmount - debt.paidAmount;
    if (amount > remaining) {
      throw new Error('PAYMENT_AMOUNT_GREATER_THAN_REMAINING');
    }

    const newPaidAmount = debt.paidAmount + amount;
    let newStatus: 'PENDING' | 'PARTIAL' | 'PAID';
    if (newPaidAmount <= 0) {
      newStatus = 'PENDING';
    } else if (newPaidAmount < debt.totalAmount) {
      newStatus = 'PARTIAL';
    } else {
      newStatus = 'PAID';
    }

    const now = new Date();
    const updatedDebt = await this.prisma.$transaction(async (tx) => {
      await tx.customerDebt.update({
        where: { id: debt.id },
        data: {
          paidAmount: newPaidAmount,
          status: newStatus,
        },
      });

      await tx.customerDebtPayment.create({
        data: {
          customerDebtId: debt.id,
          amount,
          paidAt: now,
        },
      });

      // Dar baixa nas parcelas cobertas pelo valor pago (por ordem de número).
      // Cada parcela é marcada PAID quando o total pago cobre seu valor acumulado.
      let allocated = 0;
      for (const inst of debt.installments) {
        if (inst.status === 'PAID') {
          allocated += inst.amount;
          continue;
        }
        if (allocated + inst.amount <= newPaidAmount) {
          await tx.customerDebtInstallment.update({
            where: { id: inst.id },
            data: { status: 'PAID', paidAt: now },
          });
          allocated += inst.amount;
        } else {
          break;
        }
      }

      return tx.customerDebt.findUnique({
        where: { id: debt.id },
        include: {
          installments: {
            where: { deletedAt: null },
            orderBy: { installmentNumber: 'asc' },
          },
          customer: true,
        },
      });
    });

    return updatedDebt ? this.mapToEntity(updatedDebt) : null;
  }

  /**
   * Aplica um valor às dívidas de um cliente (1 ou N), na ordem das mais antigas.
   * O valor é distribuído sequencialmente até acabar ou não haver mais dívidas pendentes.
   */
  async registerPaymentForCustomer(
    customerUuid: string,
    customerLicenseId: bigint,
    amount: number,
  ): Promise<{
    applied: { debt: CustomerDebtEntity; amountApplied: number }[];
    totalApplied: number;
    remainingAmount: number;
  }> {
    const customer = await this.prisma.customer.findFirst({
      where: {
        uuid: customerUuid,
        customerLicenseId,
        deletedAt: null,
      },
    });

    if (!customer) {
      throw new Error('CUSTOMER_NOT_FOUND');
    }

    const debts = await this.prisma.customerDebt.findMany({
      where: {
        customerId: customer.id,
        customerLicenseId,
        deletedAt: null,
        status: { in: ['PENDING', 'PARTIAL'] },
      },
      include: {
        installments: {
          where: { deletedAt: null },
          orderBy: { installmentNumber: 'asc' },
        },
        customer: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    if (debts.length === 0 || amount <= 0) {
      return { applied: [], totalApplied: 0, remainingAmount: amount };
    }

    let remainingToApply = amount;
    const applied: { debt: any; amountApplied: number }[] = [];

    const result = await this.prisma.$transaction(async (tx) => {
      for (const debt of debts) {
        if (remainingToApply <= 0) break;

        const debtRemaining = debt.totalAmount - debt.paidAmount;
        const amountToApply = Math.min(remainingToApply, debtRemaining);
        if (amountToApply <= 0) continue;

        const newPaidAmount = debt.paidAmount + amountToApply;
        let newStatus: 'PENDING' | 'PARTIAL' | 'PAID';
        if (newPaidAmount >= debt.totalAmount) {
          newStatus = 'PAID';
        } else {
          newStatus = 'PARTIAL';
        }

        const now = new Date();

        await tx.customerDebt.update({
          where: { id: debt.id },
          data: { paidAmount: newPaidAmount, status: newStatus },
        });

        await tx.customerDebtPayment.create({
          data: {
            customerDebtId: debt.id,
            amount: amountToApply,
            paidAt: now,
          },
        });

        let allocated = 0;
        for (const inst of debt.installments) {
          if (inst.status === 'PAID') {
            allocated += inst.amount;
            continue;
          }
          if (allocated + inst.amount <= newPaidAmount) {
            await tx.customerDebtInstallment.update({
              where: { id: inst.id },
              data: { status: 'PAID', paidAt: now },
            });
            allocated += inst.amount;
          } else {
            break;
          }
        }

        remainingToApply -= amountToApply;
        const updatedDebt = await tx.customerDebt.findUnique({
          where: { id: debt.id },
          include: {
            installments: {
              where: { deletedAt: null },
              orderBy: { installmentNumber: 'asc' },
            },
            customer: true,
          },
        });
        if (updatedDebt) {
          applied.push({
            debt: updatedDebt,
            amountApplied: amountToApply,
          });
        }
      }

      return {
        applied,
        totalApplied: amount - remainingToApply,
        remainingAmount: remainingToApply,
      };
    });

    return {
      applied: result.applied.map((item) => ({
        debt: this.mapToEntity(item.debt),
        amountApplied: item.amountApplied,
      })),
      totalApplied: result.totalApplied,
      remainingAmount: result.remainingAmount,
    };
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

  async findPendingInstallmentsByDebtUuid(
    debtUuid: string,
    customerLicenseId: bigint,
  ): Promise<
    | {
        installment: CustomerDebtInstallmentEntity;
        debt: CustomerDebtEntity;
      }[]
    | null
  > {
    const debt = await this.prisma.customerDebt.findFirst({
      where: {
        uuid: debtUuid,
        customerLicenseId,
        deletedAt: null,
      },
      include: {
        installments: {
          where: { deletedAt: null, status: 'PENDING' },
          orderBy: { installmentNumber: 'asc' },
        },
        customer: true,
      },
    });

    if (!debt) return null;

    return debt.installments.map((installment) => ({
      installment: new CustomerDebtInstallmentEntity({
        ...installment,
        paidAt: installment.paidAt ?? undefined,
        status: installment.status as 'PENDING' | 'PAID' | 'OVERDUE',
      }),
      debt: this.mapToEntity(debt),
    }));
  }

  async findInstallmentsByUuids(
    uuids: string[],
    customerLicenseId: bigint,
  ): Promise<
    {
      installment: CustomerDebtInstallmentEntity;
      debt: CustomerDebtEntity;
    }[]
  > {
    if (uuids.length === 0) return [];

    const installments = await this.prisma.customerDebtInstallment.findMany({
      where: { uuid: { in: uuids }, deletedAt: null },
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

    const filtered = installments.filter(
      (inst) => inst.customerDebt.customerLicenseId === customerLicenseId,
    );

    return filtered.map((installment) => ({
      installment: new CustomerDebtInstallmentEntity({
        ...installment,
        paidAt: installment.paidAt ?? undefined,
        status: installment.status as 'PENDING' | 'PAID' | 'OVERDUE',
      }),
      debt: this.mapToEntity(installment.customerDebt),
    }));
  }

  async payInstallments(
    items: { id: bigint; debtId: bigint; amount: number }[],
  ): Promise<CustomerDebtEntity[]> {
    if (items.length === 0) return [];

    const debtIds = [...new Set(items.map((item) => item.debtId))];

    return this.prisma.$transaction(async (transaction) => {
      const now = new Date();

      for (const item of items) {
        await transaction.customerDebtInstallment.update({
          where: { id: item.id },
          data: { status: 'PAID', paidAt: now },
        });
      }

      const sumByDebt = items.reduce((acc, item) => {
        acc.set(item.debtId, (acc.get(item.debtId) ?? 0) + item.amount);
        return acc;
      }, new Map<bigint, number>());

      for (const [debtId, totalAmount] of sumByDebt) {
        await transaction.customerDebt.update({
          where: { id: debtId },
          data: { paidAmount: { increment: totalAmount } },
        });
        await transaction.customerDebtPayment.create({
          data: {
            customerDebtId: debtId,
            amount: totalAmount,
            paidAt: now,
          },
        });
      }

      const debts = await transaction.customerDebt.findMany({
        where: { id: { in: debtIds } },
        include: {
          installments: {
            where: { deletedAt: null },
            orderBy: { installmentNumber: 'asc' },
          },
          customer: true,
        },
      });

      for (const debt of debts) {
        const allPaid = debt.installments.every(
          (inst) => inst.status === 'PAID',
        );
        const newStatus = allPaid ? 'PAID' : 'PARTIAL';
        await transaction.customerDebt.update({
          where: { id: debt.id },
          data: { status: newStatus },
        });
      }

      const updatedDebts = await transaction.customerDebt.findMany({
        where: { id: { in: debtIds } },
        include: {
          installments: {
            where: { deletedAt: null },
            orderBy: { installmentNumber: 'asc' },
          },
          customer: true,
        },
      });

      return updatedDebts.map((debt) => this.mapToEntity(debt));
    });
  }

  async payInstallment(
    installmentId: bigint,
    debtId: bigint,
    installmentAmount: number,
  ): Promise<CustomerDebtEntity> {
    const now = new Date();
    return this.prisma.$transaction(async (transaction) => {
      await transaction.customerDebtInstallment.update({
        where: { id: installmentId },
        data: { status: 'PAID', paidAt: now },
      });

      await transaction.customerDebtPayment.create({
        data: {
          customerDebtId: debtId,
          amount: installmentAmount,
          paidAt: now,
        },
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
      const newStatus = allPaid ? 'PAID' : 'PARTIAL';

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

  /**
   * Parcelas para relatório: filtro por data de vencimento e opcionalmente status.
   * Retorna parcelas com dívida e cliente para relatório de vencimentos.
   */
  async findInstallmentsForReport(
    customerLicenseId: bigint,
    options: {
      dueDateFrom?: Date;
      dueDateTo?: Date;
      status?: ('PENDING' | 'PAID' | 'OVERDUE')[];
    },
  ): Promise<
    {
      installment: CustomerDebtInstallmentEntity;
      debt: CustomerDebtEntity;
    }[]
  > {
    const whereClause: any = {
      deletedAt: null,
      customerDebt: {
        customerLicenseId,
        deletedAt: null,
      },
    };

    if (options.dueDateFrom || options.dueDateTo) {
      whereClause.dueDate = {};
      if (options.dueDateFrom) whereClause.dueDate.gte = options.dueDateFrom;
      if (options.dueDateTo) whereClause.dueDate.lte = options.dueDateTo;
    }

    if (options.status?.length) {
      whereClause.status = { in: options.status };
    }

    const installments = await this.prisma.customerDebtInstallment.findMany({
      where: whereClause,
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
      orderBy: { dueDate: 'asc' },
    });

    return installments.map((inst) => ({
      installment: new CustomerDebtInstallmentEntity({
        ...inst,
        paidAt: inst.paidAt ?? undefined,
        status: inst.status as 'PENDING' | 'PAID' | 'OVERDUE',
      }),
      debt: this.mapToEntity(inst.customerDebt),
    }));
  }

  async findPaymentHistoryByDebtUuid(
    debtUuid: string,
    customerLicenseId: bigint,
  ): Promise<{ date: string; amount: number }[] | null> {
    const debt = await this.prisma.customerDebt.findFirst({
      where: {
        uuid: debtUuid,
        customerLicenseId,
        deletedAt: null,
      },
    });

    if (!debt) return null;

    const payments = await this.prisma.customerDebtPayment.findMany({
      where: { customerDebtId: debt.id },
      orderBy: { paidAt: 'desc' },
    });

    return payments.map((payment) => ({
      date: payment.paidAt.toISOString().split('T')[0],
      amount: payment.amount,
    }));
  }

  async findPaymentHistoryByCustomerUuid(
    customerUuid: string,
    customerLicenseId: bigint,
  ): Promise<{ date: string; amount: number }[] | null> {
    const customer = await this.prisma.customer.findFirst({
      where: {
        uuid: customerUuid,
        customerLicenseId,
        deletedAt: null,
      },
    });

    if (!customer) return null;

    const payments = await this.prisma.customerDebtPayment.findMany({
      where: {
        customerDebt: {
          customerId: customer.id,
          customerLicenseId,
          deletedAt: null,
        },
      },
      orderBy: { paidAt: 'desc' },
    });

    return payments.map((payment) => ({
      date: payment.paidAt.toISOString().split('T')[0],
      amount: payment.amount,
    }));
  }

  private mapToEntity(debt: any): CustomerDebtEntity {
    return new CustomerDebtEntity({
      ...debt,
      status: debt.status as 'PENDING' | 'PARTIAL' | 'PAID',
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
