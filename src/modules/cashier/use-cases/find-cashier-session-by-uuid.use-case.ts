import { HttpStatus, Injectable } from '@nestjs/common';
import { CashierRepository } from '../repositories/cashier.repository';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class FindCashierSessionByUuidUseCase {
  constructor(private readonly cashierRepository: CashierRepository) {}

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

    const session = await this.cashierRepository.findByUuid(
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

    return session;
  }
}
