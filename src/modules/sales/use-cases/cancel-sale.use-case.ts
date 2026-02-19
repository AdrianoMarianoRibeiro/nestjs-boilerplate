import { HttpStatus, Injectable } from '@nestjs/common';
import { SaleRepository } from '../repositories/sale.repository';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { UpsertDashboardSummaryUseCase } from '../../dashboard/use-cases/upsert-dashboard-summary.use-case';
import { RecordDashboardTransactionUseCase } from '../../dashboard/use-cases/record-dashboard-transaction.use-case';

@Injectable()
export class CancelSaleUseCase {
  constructor(
    private readonly saleRepository: SaleRepository,
    private readonly upsertDashboardSummaryUseCase: UpsertDashboardSummaryUseCase,
    private readonly recordDashboardTransactionUseCase: RecordDashboardTransactionUseCase,
  ) {}

  async execute(uuid: string, currentUser: UserEntity): Promise<void> {
    const customerLicenseId = currentUser.customerLicenseId;

    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const sale = await this.saleRepository.findByUuid(uuid, customerLicenseId);

    if (!sale) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Venda não encontrada',
      });
    }

    if (sale.status === 'CANCELED') {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'Venda já está cancelada',
      });
    }

    await this.saleRepository.delete(uuid, customerLicenseId);

    // Register dashboard metrics (fire-and-forget — falha nunca reverte o cancelamento)
    try {
      await Promise.all([
        this.upsertDashboardSummaryUseCase.onSaleCanceled({
          customerLicenseId,
          canceledSalesAmount: sale.totalValue,
        }),
        this.recordDashboardTransactionUseCase.execute({
          customerLicenseId,
          type:          'SALE_CANCELED',
          referenceUuid: sale.uuid,
          amount:        sale.totalValue,
          description:   `Venda cancelada`,
          metadata: {
            totalValue: sale.totalValue,
          },
        }),
      ]);
    } catch {
      // Dashboard recording nunca bloqueia a operação principal
    }
  }
}
