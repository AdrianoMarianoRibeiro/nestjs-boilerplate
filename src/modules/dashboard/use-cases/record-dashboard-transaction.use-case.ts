import { Injectable } from '@nestjs/common';
import {
  CreateDashboardTransactionData,
  DashboardTransactionRepository,
} from '../repositories/dashboard-transaction.repository';
import { DashboardTransactionEntity } from '../entities/dashboard-transaction.entity';

@Injectable()
export class RecordDashboardTransactionUseCase {
  constructor(
    private readonly dashboardTransactionRepository: DashboardTransactionRepository,
  ) {}

  async execute(
    data: CreateDashboardTransactionData,
  ): Promise<DashboardTransactionEntity> {
    return this.dashboardTransactionRepository.create(data);
  }
}
