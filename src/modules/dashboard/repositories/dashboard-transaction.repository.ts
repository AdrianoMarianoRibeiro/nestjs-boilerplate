import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../common/prisma/prisma.service';
import {
  DashboardTransactionEntity,
  DashboardTransactionType,
} from '../entities/dashboard-transaction.entity';

export interface CreateDashboardTransactionData {
  customerLicenseId: bigint;
  type: DashboardTransactionType;
  referenceUuid?: string;
  amount?: number;
  description?: string;
  metadata?: Record<string, unknown>;
  occurredAt?: Date;
}

@Injectable()
export class DashboardTransactionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateDashboardTransactionData): Promise<DashboardTransactionEntity> {
    const transaction = await this.prisma.dashboardTransaction.create({
      data: {
        customerLicenseId: data.customerLicenseId,
        type:              data.type,
        referenceUuid:     data.referenceUuid   ?? undefined,
        amount:            data.amount          ?? undefined,
        description:       data.description     ?? undefined,
        metadata:          (data.metadata as Prisma.InputJsonValue) ?? Prisma.JsonNull,
        occurredAt:        data.occurredAt      ?? new Date(),
      },
    });

    return this.toEntity(transaction);
  }

  async findAllPaginated(
    skip: number,
    take: number,
    customerLicenseId: bigint,
    type?: DashboardTransactionType,
    startDate?: Date,
    endDate?: Date,
  ): Promise<DashboardTransactionEntity[]> {
    const where: Prisma.DashboardTransactionWhereInput = {
      customerLicenseId,
      deletedAt: null,
    };

    if (type) {
      where.type = type;
    }

    if (startDate || endDate) {
      where.occurredAt = {};
      if (startDate) where.occurredAt.gte = startDate;
      if (endDate) where.occurredAt.lte = endDate;
    }

    const transactions = await this.prisma.dashboardTransaction.findMany({
      where,
      skip,
      take,
      orderBy: { occurredAt: 'desc' },
    });

    return transactions.map((transaction) => this.toEntity(transaction));
  }

  async count(
    customerLicenseId: bigint,
    type?: DashboardTransactionType,
    startDate?: Date,
    endDate?: Date,
  ): Promise<number> {
    const where: Prisma.DashboardTransactionWhereInput = {
      customerLicenseId,
      deletedAt: null,
    };

    if (type) {
      where.type = type;
    }

    if (startDate || endDate) {
      where.occurredAt = {};
      if (startDate) where.occurredAt.gte = startDate;
      if (endDate) where.occurredAt.lte = endDate;
    }

    return this.prisma.dashboardTransaction.count({ where });
  }

  private toEntity(raw: Record<string, unknown>): DashboardTransactionEntity {
    return new DashboardTransactionEntity({
      id:                raw.id as bigint,
      uuid:              raw.uuid as string,
      customerLicenseId: raw.customerLicenseId as bigint,
      type:              raw.type as DashboardTransactionType,
      referenceUuid:     raw.referenceUuid as string | null,
      amount:            raw.amount as number | null,
      description:       raw.description as string | null,
      metadata:          raw.metadata as Record<string, unknown> | null,
      occurredAt:        raw.occurredAt as Date,
      createdAt:         raw.createdAt as Date,
      updatedAt:         raw.updatedAt as Date,
      deletedAt:         raw.deletedAt as Date | null,
    });
  }
}
