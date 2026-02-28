import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { RecordDashboardTransactionUseCase } from '../../dashboard/use-cases/record-dashboard-transaction.use-case';
import { UpsertDashboardSummaryUseCase } from '../../dashboard/use-cases/upsert-dashboard-summary.use-case';
import { PayInstallmentBatchDto } from '../dto/pay-installment-batch.dto';
import { CustomerDebtEntity } from '../entities/customer-debt.entity';
import { CustomerDebtRepository } from '../repositories/customer-debt.repository';

type PayInstallmentItem = { id: bigint; debtId: bigint; amount: number };

@Injectable()
export class PayInstallmentBatchUseCase {
  constructor(
    private readonly customerDebtRepository: CustomerDebtRepository,
    private readonly upsertDashboardSummaryUseCase: UpsertDashboardSummaryUseCase,
    private readonly recordDashboardTransactionUseCase: RecordDashboardTransactionUseCase,
  ) {}

  async execute(
    dto: PayInstallmentBatchDto,
    currentUser: UserEntity,
  ): Promise<CustomerDebtEntity[]> {
    const customerLicenseId = currentUser.customerLicenseId;

    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const hasInstallmentUuids =
      dto.installmentUuids && dto.installmentUuids.length > 0;
    const hasDebtUuid = !!dto.debtUuid;

    if (hasInstallmentUuids && hasDebtUuid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'Informe apenas um dos campos: installmentUuids ou debtUuid, não ambos.',
      });
    }

    if (!hasInstallmentUuids && !hasDebtUuid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'Informe installmentUuids (lista de parcelas) ou debtUuid (quitar todas as parcelas do fiado).',
      });
    }

    const items = dto.debtUuid
      ? await this.resolveItemsFromDebtUuid(dto.debtUuid, customerLicenseId)
      : await this.resolveItemsFromInstallmentUuids(
          dto.installmentUuids ?? [],
          customerLicenseId,
        );

    const updatedDebts =
      await this.customerDebtRepository.payInstallments(items);

    void this.recordDashboardMetrics(updatedDebts, items, customerLicenseId);

    return updatedDebts;
  }

  private async resolveItemsFromDebtUuid(
    debtUuid: string,
    customerLicenseId: bigint,
  ): Promise<PayInstallmentItem[]> {
    const pending =
      await this.customerDebtRepository.findPendingInstallmentsByDebtUuid(
        debtUuid,
        customerLicenseId,
      );

    if (!pending || pending.length === 0) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'Fiado não encontrado ou não há parcelas pendentes para este fiado.',
      });
    }

    return pending.map(({ installment, debt }) => ({
      id: installment.id,
      debtId: debt.id,
      amount: installment.amount,
    }));
  }

  private async resolveItemsFromInstallmentUuids(
    installmentUuids: string[],
    customerLicenseId: bigint,
  ): Promise<PayInstallmentItem[]> {
    const uniqueUuids = [...new Set(installmentUuids)];
    const results = await this.customerDebtRepository.findInstallmentsByUuids(
      uniqueUuids,
      customerLicenseId,
    );

    if (results.length !== uniqueUuids.length) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Uma ou mais parcelas não foram encontradas ou não pertencem à sua licença.',
      });
    }

    const alreadyPaid = results.filter((r) => r.installment.status === 'PAID');
    if (alreadyPaid.length > 0) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'Uma ou mais parcelas já foram pagas.',
      });
    }

    const debtPaid = results.find((r) => r.debt.status === 'PAID');
    if (debtPaid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'Um dos fiados informados já está quitado.',
      });
    }

    return results.map(({ installment, debt }) => ({
      id: installment.id,
      debtId: debt.id,
      amount: installment.amount,
    }));
  }

  private async recordDashboardMetrics(
    updatedDebts: CustomerDebtEntity[],
    items: PayInstallmentItem[],
    customerLicenseId: bigint,
  ): Promise<void> {
    try {
      let totalPaid = 0;
      const debtById = new Map(updatedDebts.map((d) => [String(d.id), d]));

      for (const item of items) {
        totalPaid += item.amount;
        const debt = debtById.get(String(item.debtId));
        if (debt) {
          await this.recordDashboardTransactionUseCase.execute({
            customerLicenseId,
            type: 'DEBT_PAYMENT',
            referenceUuid: debt.uuid,
            amount: item.amount,
            description: `Pagamento em lote - fiado ${debt.uuid}`,
            metadata: {
              debtStatus: debt.status,
              paidAmount: debt.paidAmount,
              totalAmount: debt.totalAmount,
            },
          });
        }
      }

      if (totalPaid > 0) {
        await this.upsertDashboardSummaryUseCase.onDebtPaid({
          customerLicenseId,
          debtPaidAmount: totalPaid,
        });
      }
    } catch {
      // Dashboard recording nunca bloqueia a operação principal
    }
  }
}
