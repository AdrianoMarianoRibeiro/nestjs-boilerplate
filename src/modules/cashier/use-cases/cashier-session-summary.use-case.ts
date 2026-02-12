import { HttpStatus, Injectable } from '@nestjs/common';
import { CashierRepository } from '../repositories/cashier.repository';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { ArithmeticOperationUtil } from '../../../common/utils/arithmetic-operation.util';

export interface CashierSessionSummary {
  session: CashierSessionEntity;
  salesCount: number;
  totalSales: number;
  paymentTotals: Record<string, number>;
  expectedBalance: number;
  difference: number | null;
}

@Injectable()
export class CashierSessionSummaryUseCase {
  constructor(private readonly cashierRepository: CashierRepository) {}

  async execute(
    uuid: string,
    currentUser: UserEntity,
  ): Promise<CashierSessionSummary> {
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
        data: `Sessão de caixa com UUID ${uuid} não encontrada`,
      });
    }

    const paymentTotals: Record<string, number> = {
      CASH: 0,
      CREDIT_CARD: 0,
      DEBIT_CARD: 0,
      PIX: 0,
      TERM: 0,
    };
    let totalSales = 0;
    let salesCount = 0;

    for (const sale of session.sales || []) {
      if (sale.status === 'CANCELED') continue;
      salesCount++;
      totalSales = ArithmeticOperationUtil.addition(
        totalSales,
        sale.totalValue,
      );
      for (const payment of sale.payments || []) {
        paymentTotals[payment.method] = ArithmeticOperationUtil.addition(
          paymentTotals[payment.method] || 0,
          payment.amount,
        );
      }
    }

    const expectedBalance = ArithmeticOperationUtil.addition(
      session.openingBalance,
      paymentTotals.CASH,
    );
    const difference =
      session.closingBalance !== undefined && session.closingBalance !== null
        ? ArithmeticOperationUtil.subtraction(
            session.closingBalance,
            expectedBalance,
          )
        : null;

    return {
      session,
      salesCount,
      totalSales,
      paymentTotals,
      expectedBalance,
      difference,
    };
  }
}
