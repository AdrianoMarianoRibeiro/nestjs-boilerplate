import { HttpStatus, Injectable } from '@nestjs/common';
import { CashierRepository } from '../repositories/cashier.repository';
import { CloseCashierSessionDto } from '../dto/close-cashier-session.dto';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';

@Injectable()
export class CloseCashierUseCase {
  constructor(private readonly cashierRepository: CashierRepository) {}

  async execute(
    uuid: string,
    dto: CloseCashierSessionDto,
  ): Promise<CashierSessionEntity> {
    const session = await this.cashierRepository.findByUuid(uuid);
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

    return this.cashierRepository.update(uuid, {
      closingBalance: dto.closingBalance,
      status: 'CLOSED',
      closedAt: new Date(),
    });
  }
}
