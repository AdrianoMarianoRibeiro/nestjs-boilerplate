import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { CustomerDebtEntity } from '../entities/customer-debt.entity';
import { RegisterDebtPaymentDto } from '../dto/register-debt-payment.dto';
import { CustomerDebtRepository } from '../repositories/customer-debt.repository';

@Injectable()
export class RegisterDebtPaymentUseCase {
  constructor(
    private readonly customerDebtRepository: CustomerDebtRepository,
  ) {}

  async execute(
    debtUuid: string,
    dto: RegisterDebtPaymentDto,
    currentUser: UserEntity,
  ): Promise<{
    debt: CustomerDebtEntity;
    paymentHistory: { date: string; amount: number }[];
  }> {
    const customerLicenseId = currentUser.customerLicenseId;
    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const amount = dto.amount;
    if (amount <= 0) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'O valor do pagamento deve ser maior que zero',
      });
    }

    try {
      const updatedDebt =
        await this.customerDebtRepository.registerCustomPayment(
          debtUuid,
          customerLicenseId,
          amount,
        );

      if (!updatedDebt) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.NOT_FOUND,
          data: 'Dívida não encontrada',
        });
      }

      const paymentHistory =
        (await this.customerDebtRepository.findPaymentHistoryByDebtUuid(
          debtUuid,
          customerLicenseId,
        )) ?? [];

      return { debt: updatedDebt, paymentHistory };
    } catch (error: any) {
      if (
        typeof error?.message === 'string' &&
        error.message === 'PAYMENT_AMOUNT_GREATER_THAN_REMAINING'
      ) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.BAD_REQUEST,
          data: 'O valor do pagamento não pode ser maior que o valor restante da dívida',
        });
      }
      throw error;
    }
  }
}
