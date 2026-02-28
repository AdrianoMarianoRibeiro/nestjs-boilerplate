import { HttpStatus, Injectable } from '@nestjs/common';
import { CashierRepository } from '../repositories/cashier.repository';
import { OpenCashierSessionDto } from '../dto/open-cashier-session.dto';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { UpsertDashboardSummaryUseCase } from '../../dashboard/use-cases/upsert-dashboard-summary.use-case';
import { RecordDashboardTransactionUseCase } from '../../dashboard/use-cases/record-dashboard-transaction.use-case';

@Injectable()
export class OpenCashierUseCase {
  constructor(
    private readonly cashierRepository: CashierRepository,
    private readonly upsertDashboardSummaryUseCase: UpsertDashboardSummaryUseCase,
    private readonly recordDashboardTransactionUseCase: RecordDashboardTransactionUseCase,
  ) {}

  async execute(
    dto: OpenCashierSessionDto,
    currentUser: UserEntity,
  ): Promise<CashierSessionEntity> {
    const customerLicenseId = currentUser.customerLicenseId;

    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const activeSession = await this.cashierRepository.findActiveSession(
      currentUser.id,
      customerLicenseId,
    );

    if (activeSession) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.CONFLICT,
        data: 'Você já possui uma sessão de caixa aberta',
      });
    }

    const session = await this.cashierRepository.create({
      userId: currentUser.id,
      openingBalance: dto.openingBalance,
      customerLicenseId,
    });

    // Register dashboard metrics (fire-and-forget — falha nunca reverte a abertura do caixa)
    try {
      await Promise.all([
        this.upsertDashboardSummaryUseCase.onCashierOpened({
          customerLicenseId,
        }),
        this.recordDashboardTransactionUseCase.execute({
          customerLicenseId,
          type: 'CASHIER_OPENED',
          referenceUuid: session.uuid,
          amount: dto.openingBalance,
          description: `Caixa aberto com saldo inicial de R$ ${dto.openingBalance.toFixed(2)}`,
        }),
      ]);
    } catch {
      // Dashboard recording nunca bloqueia a operação principal
    }

    return session;
  }
}
