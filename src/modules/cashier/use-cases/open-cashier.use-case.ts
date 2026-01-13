import { ConflictException, Injectable } from '@nestjs/common';
import { CashierRepository } from '../repositories/cashier.repository';
import { OpenCashierSessionDto } from '../dto/open-cashier-session.dto';
import { CashierSessionEntity } from '../entities/cashier-session.entity';

@Injectable()
export class OpenCashierUseCase {
  constructor(private readonly cashierRepository: CashierRepository) {}

  async execute(dto: OpenCashierSessionDto): Promise<CashierSessionEntity> {
    const activeSession = await this.cashierRepository.findActiveSession(
      dto.userId,
    );
    if (activeSession) {
      throw new ConflictException('User already has an open cashier session');
    }
    return this.cashierRepository.create({
      userUuid: dto.userId,
      openingBalance: dto.openingBalance,
    });
  }
}
