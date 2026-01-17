import { HttpStatus, Injectable } from '@nestjs/common';
import { CashierRepository } from '../repositories/cashier.repository';
import { OpenCashierSessionDto } from '../dto/open-cashier-session.dto';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
import { UserRepository } from '../../users/repositories/user.repository';
import { CustomException } from '../../../common/exceptions/custom.exception';

@Injectable()
export class OpenCashierUseCase {
  constructor(
    private readonly cashierRepository: CashierRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async execute(dto: OpenCashierSessionDto): Promise<CashierSessionEntity> {
    const user = await this.userRepository.findByUuid(dto.userId);
    if (!user) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Usuário com UUID ${dto.userId} não encontrado`,
      });
    }

    const activeSession = await this.cashierRepository.findActiveSession(
      user.id,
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
    });
  }
}
