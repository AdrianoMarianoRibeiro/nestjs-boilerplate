import { HttpStatus, Injectable } from '@nestjs/common';
import { CashierRepository } from '../repositories/cashier.repository';
import { CloseCashierSessionDto } from '../dto/close-cashier-session.dto';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class CloseCashierUseCase {
  constructor(private readonly cashierRepository: CashierRepository) {}

  async execute(
    uuid: string,
    dto: CloseCashierSessionDto,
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

    return this.cashierRepository.update(uuid, customerLicenseId, {
      closingBalance: dto.closingBalance,
      status: 'CLOSED',
      closedAt: new Date(),
    });
  }
}
