import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomerDebtRepository } from '../repositories/customer-debt.repository';
import { CustomerDebtEntity } from '../entities/customer-debt.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class FindCustomerDebtByUuidUseCase {
  constructor(
    private readonly customerDebtRepository: CustomerDebtRepository,
  ) {}

  async execute(
    uuid: string,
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

    const debt = await this.customerDebtRepository.findByUuid(
      uuid,
      customerLicenseId,
    );

    if (!debt) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Fiado com UUID ${uuid} não encontrado`,
      });
    }

    const paymentHistory =
      (await this.customerDebtRepository.findPaymentHistoryByDebtUuid(
        uuid,
        customerLicenseId,
      )) ?? [];

    return { debt, paymentHistory };
  }
}
