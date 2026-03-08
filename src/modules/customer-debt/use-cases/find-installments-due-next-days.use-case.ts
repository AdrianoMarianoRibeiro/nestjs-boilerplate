import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { CustomerDebtInstallmentEntity } from '../entities/customer-debt-installment.entity';
import { CustomerDebtEntity } from '../entities/customer-debt.entity';
import { CustomerDebtRepository } from '../repositories/customer-debt.repository';
import { QueryInstallmentsDueNextDaysDto } from '../dto/query-installments-due-next-days.dto';

export interface InstallmentDueNextDaysItem {
  installment: CustomerDebtInstallmentEntity;
  debt: CustomerDebtEntity;
}

export interface InstallmentsDueNextDaysResult {
  items: InstallmentDueNextDaysItem[];
  totalAmount: number;
  totalCount: number;
  fromDate: string;
  toDate: string;
  days: number;
}

@Injectable()
export class FindInstallmentsDueNextDaysUseCase {
  constructor(
    private readonly customerDebtRepository: CustomerDebtRepository,
  ) {}

  async execute(
    dto: QueryInstallmentsDueNextDaysDto,
    currentUser: UserEntity,
  ): Promise<InstallmentsDueNextDaysResult> {
    const customerLicenseId = currentUser.customerLicenseId;
    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const days = dto.days ?? 7;
    const fromDate = new Date();
    fromDate.setHours(0, 0, 0, 0);
    const toDate = new Date(fromDate);
    toDate.setDate(toDate.getDate() + days);
    toDate.setHours(23, 59, 59, 999);

    const rows = await this.customerDebtRepository.findInstallmentsForReport(
      customerLicenseId,
      {
        dueDateFrom: fromDate,
        dueDateTo: toDate,
        status: ['PENDING'],
      },
    );

    const totalAmount = rows.reduce(
      (sum, { installment }) => sum + installment.amount,
      0,
    );

    return {
      items: rows,
      totalAmount,
      totalCount: rows.length,
      fromDate: fromDate.toISOString().slice(0, 10),
      toDate: toDate.toISOString().slice(0, 10),
      days,
    };
  }
}
