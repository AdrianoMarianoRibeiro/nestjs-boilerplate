import { HttpStatus, Injectable } from '@nestjs/common';
import { CashierRepository } from '../repositories/cashier.repository';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { ArithmeticOperationUtil } from '../../../common/utils/arithmetic-operation.util';
import { RecordDashboardTransactionUseCase } from '../../dashboard/use-cases/record-dashboard-transaction.use-case';

@Injectable()
export class CloseCashierUseCase {
  constructor(
    private readonly cashierRepository: CashierRepository,
    private readonly recordDashboardTransactionUseCase: RecordDashboardTransactionUseCase,
  ) {}

  async execute(
    uuid: string,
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

    const session = await this.cashierRepository.findByUuidWithSales(
      uuid,
      customerLicenseId,
    );

    if (!session) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Sessão de caixa não encontrada',
      });
    }

    if (session.status === 'CLOSED') {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'Sessão de caixa já está fechada',
      });
    }

    const closingBalance = this.calculateClosingBalance(session);

    const updatedSession = await this.cashierRepository.update(
      uuid,
      customerLicenseId,
      {
        closingBalance,
        status: 'CLOSED',
        closedAt: new Date(),
      },
    );

    // Register dashboard transaction (fire-and-forget — falha nunca reverte o fechamento)
    try {
      await this.recordDashboardTransactionUseCase.execute({
        customerLicenseId,
        type:          'CASHIER_CLOSED',
        referenceUuid: updatedSession.uuid,
        amount:        closingBalance,
        description:   `Caixa fechado com saldo final de R$ ${closingBalance.toFixed(2)}`,
      });
    } catch {
      // Dashboard recording nunca bloqueia a operação principal
    }

    return updatedSession;
  }

  private calculateClosingBalance(session: CashierSessionEntity): number {
    let totalFromSales = 0;

    for (const sale of session.sales || []) {
      if (sale.status === 'CANCELED') continue;

      for (const payment of sale.payments || []) {
        totalFromSales = ArithmeticOperationUtil.addition(
          totalFromSales,
          payment.amount,
        );
      }
    }

    return ArithmeticOperationUtil.addition(
      session.openingBalance,
      totalFromSales,
    );
  }
}
