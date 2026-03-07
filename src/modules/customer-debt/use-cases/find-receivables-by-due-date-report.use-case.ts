import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { CustomerDebtInstallmentEntity } from '../entities/customer-debt-installment.entity';
import { CustomerDebtEntity } from '../entities/customer-debt.entity';
import { CustomerDebtRepository } from '../repositories/customer-debt.repository';
import { QueryReceivablesByDueDateDto } from '../dto/query-receivables-by-due-date.dto';

export interface ReceivablesByDueDateItem {
  installment: CustomerDebtInstallmentEntity;
  debt: CustomerDebtEntity;
}

export interface ReceivablesByDueDateReportResult {
  items: ReceivablesByDueDateItem[];
  totalAmount: number;
  totalCount: number;
  byDueDate: { dueDate: string; count: number; totalAmount: number }[];
}

@Injectable()
export class FindReceivablesByDueDateReportUseCase {
  constructor(
    private readonly customerDebtRepository: CustomerDebtRepository,
  ) {}

  async execute(
    dto: QueryReceivablesByDueDateDto,
    currentUser: UserEntity,
  ): Promise<ReceivablesByDueDateReportResult> {
    const customerLicenseId = currentUser.customerLicenseId;
    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const dueDateFrom = dto.startDate
      ? new Date(dto.startDate + 'T00:00:00.000Z')
      : undefined;
    const dueDateTo = dto.endDate
      ? new Date(dto.endDate + 'T23:59:59.999Z')
      : undefined;

    const statusFilter = dto.status ? [dto.status] : undefined;

    const rows = await this.customerDebtRepository.findInstallmentsForReport(
      customerLicenseId,
      {
        dueDateFrom,
        dueDateTo,
        status: statusFilter,
      },
    );

    let totalAmount = 0;
    const byDueDateMap = new Map<
      string,
      { count: number; totalAmount: number }
    >();

    for (const { installment } of rows) {
      totalAmount += installment.amount;
      const key = installment.dueDate.toISOString().slice(0, 10);
      const agg = byDueDateMap.get(key) ?? { count: 0, totalAmount: 0 };
      agg.count += 1;
      agg.totalAmount += installment.amount;
      byDueDateMap.set(key, agg);
    }

    const byDueDate = Array.from(byDueDateMap.entries())
      .map(([dueDate, agg]) => ({
        dueDate,
        count: agg.count,
        totalAmount: agg.totalAmount,
      }))
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

    return {
      items: rows,
      totalAmount,
      totalCount: rows.length,
      byDueDate,
    };
  }
}
