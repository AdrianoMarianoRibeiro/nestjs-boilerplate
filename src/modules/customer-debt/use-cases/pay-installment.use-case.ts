import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomerDebtRepository } from '../repositories/customer-debt.repository';
import { CustomerDebtEntity } from '../entities/customer-debt.entity';
import { PayInstallmentDto } from '../dto/pay-installment.dto';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { UpsertDashboardSummaryUseCase } from '../../dashboard/use-cases/upsert-dashboard-summary.use-case';
import { RecordDashboardTransactionUseCase } from '../../dashboard/use-cases/record-dashboard-transaction.use-case';

@Injectable()
export class PayInstallmentUseCase {
  constructor(
    private readonly customerDebtRepository: CustomerDebtRepository,
    private readonly upsertDashboardSummaryUseCase: UpsertDashboardSummaryUseCase,
    private readonly recordDashboardTransactionUseCase: RecordDashboardTransactionUseCase,
  ) {}

  async execute(
    dto: PayInstallmentDto,
    currentUser: UserEntity,
  ): Promise<CustomerDebtEntity> {
    const customerLicenseId = currentUser.customerLicenseId;

    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const result = await this.customerDebtRepository.findInstallmentByUuid(
      dto.installmentUuid,
      customerLicenseId,
    );

    if (!result) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Parcela não encontrada',
      });
    }

    const { installment, debt } = result;

    if (installment.status === 'PAID') {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'Esta parcela já foi paga',
      });
    }

    if (debt.status === 'PAID') {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'Este fiado já foi quitado',
      });
    }

    const updatedDebt = await this.customerDebtRepository.payInstallment(
      installment.id,
      debt.id,
      installment.amount,
    );

    // Register dashboard metrics (fire-and-forget — falha nunca reverte o pagamento)
    try {
      await Promise.all([
        this.upsertDashboardSummaryUseCase.onDebtPaid({
          customerLicenseId,
          debtPaidAmount: installment.amount,
        }),
        this.recordDashboardTransactionUseCase.execute({
          customerLicenseId,
          type:          'DEBT_PAYMENT',
          referenceUuid: debt.uuid,
          amount:        installment.amount,
          description:   `Parcela ${installment.installmentNumber} paga - fiado ${debt.uuid}`,
          metadata: {
            installmentNumber: installment.installmentNumber,
            debtStatus:        updatedDebt.status,
            paidAmount:        updatedDebt.paidAmount,
            totalAmount:       updatedDebt.totalAmount,
          },
        }),
      ]);
    } catch {
      // Dashboard recording nunca bloqueia a operação principal
    }

    return updatedDebt;
  }
}
