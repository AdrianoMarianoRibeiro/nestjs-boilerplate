import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CashierRepository } from '../repositories/cashier.repository';
import { CloseCashierSessionDto } from '../dto/close-cashier-session.dto';
import { CashierSessionEntity } from '../entities/cashier-session.entity';

@Injectable()
export class CloseCashierUseCase {
  constructor(private readonly cashierRepository: CashierRepository) {}

  async execute(
    uuid: string,
    dto: CloseCashierSessionDto,
  ): Promise<CashierSessionEntity> {
    const session = await this.cashierRepository.findByUuid(uuid);
    if (!session) {
      throw new NotFoundException('Cashier session not found');
    }
    if (session.status === 'CLOSED') {
      throw new BadRequestException('Cashier session is already closed');
    }

    return this.cashierRepository.update(uuid, {
      closingBalance: dto.closingBalance,
      status: 'CLOSED',
      closedAt: new Date(),
    });
  }
}
