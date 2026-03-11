import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { CustomerDebtRepository } from '../repositories/customer-debt.repository';

@Injectable()
export class GetPaymentHistoryUseCase {
  constructor(
    private readonly customerDebtRepository: CustomerDebtRepository,
  ) {}

  async execute(
    customerUuid: string,
    currentUser: UserEntity,
  ): Promise<{ date: string; amount: number }[]> {
    const customerLicenseId = currentUser.customerLicenseId;
    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const paymentHistory =
      await this.customerDebtRepository.findPaymentHistoryByCustomerUuid(
        customerUuid,
        customerLicenseId,
      );

    if (paymentHistory === null) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Cliente com UUID ${customerUuid} não encontrado`,
      });
    }

    return paymentHistory;
  }
}
