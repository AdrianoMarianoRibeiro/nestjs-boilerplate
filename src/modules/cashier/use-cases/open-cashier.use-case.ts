import { HttpStatus, Injectable } from '@nestjs/common';
import { CashierRepository } from '../repositories/cashier.repository';
import { OpenCashierSessionDto } from '../dto/open-cashier-session.dto';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
import { UserRepository } from '../../users/repositories/user.repository';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class OpenCashierUseCase {
  constructor(
    private readonly cashierRepository: CashierRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async execute(
    dto: OpenCashierSessionDto,
    currentUser: UserEntity,
  ): Promise<CashierSessionEntity> {
    const customerLicenseUuid = currentUser.customerLicenseUuid;

    if (!customerLicenseUuid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const user = await this.userRepository.findByUuid(dto.userId);
    if (!user) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Usuário com UUID ${dto.userId} não encontrado`,
      });
    }

    // Verify user belongs to same customer license
    if (user.customerLicenseUuid !== customerLicenseUuid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não pertence à mesma licença de cliente',
      });
    }

    const activeSession = await this.cashierRepository.findActiveSession(
      user.id,
      currentUser.customerLicenseId!,
    );
    if (activeSession) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.CONFLICT,
        data: 'Usuário já possui uma sessão de caixa aberta',
      });
    }
    return this.cashierRepository.create({
      userId: user.id,
      openingBalance: dto.openingBalance,
      customerLicenseUuid,
    });
  }
}
