import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomerDebtRepository } from '../repositories/customer-debt.repository';
import { CustomerDebtEntity } from '../entities/customer-debt.entity';
import { PayInstallmentDto } from '../dto/pay-installment.dto';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class PayInstallmentUseCase {
  constructor(
    private readonly customerDebtRepository: CustomerDebtRepository,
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

    return this.customerDebtRepository.payInstallment(
      installment.id,
      debt.id,
      installment.amount,
    );
  }
}
