import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { CustomerDebtEntity } from '../entities/customer-debt.entity';
import { RegisterPaymentForCustomerDto } from '../dto/register-payment-for-customer.dto';
import { CustomerDebtRepository } from '../repositories/customer-debt.repository';

export interface RegisterPaymentForCustomerResult {
  applied: { debt: CustomerDebtEntity; amountApplied: number }[];
  totalApplied: number;
  remainingAmount: number;
}

@Injectable()
export class RegisterPaymentForCustomerUseCase {
  constructor(
    private readonly customerDebtRepository: CustomerDebtRepository,
  ) {}

  async execute(
    dto: RegisterPaymentForCustomerDto,
    currentUser: UserEntity,
  ): Promise<RegisterPaymentForCustomerResult> {
    const customerLicenseId = currentUser.customerLicenseId;
    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    if (dto.amount <= 0) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'O valor do pagamento deve ser maior que zero',
      });
    }

    try {
      return await this.customerDebtRepository.registerPaymentForCustomer(
        dto.customerUuid,
        customerLicenseId,
        dto.amount,
      );
    } catch (error: unknown) {
      if (
        error &&
        typeof error === 'object' &&
        'message' in error &&
        (error as { message: string }).message === 'CUSTOMER_NOT_FOUND'
      ) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.NOT_FOUND,
          data: 'Cliente não encontrado',
        });
      }
      throw error;
    }
  }
}
