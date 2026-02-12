import { HttpStatus, Injectable } from '@nestjs/common';
import { CashierRepository } from '../repositories/cashier.repository';
import { OpenCashierSessionDto } from '../dto/open-cashier-session.dto';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class OpenCashierUseCase {
  constructor(private readonly cashierRepository: CashierRepository) {}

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

    return this.cashierRepository.create({
      userId: currentUser.id,
      openingBalance: dto.openingBalance,
      customerLicenseId,
    });
  }
}
