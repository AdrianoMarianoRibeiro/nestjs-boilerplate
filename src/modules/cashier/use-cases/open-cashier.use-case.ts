import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CashierRepository } from '../repositories/cashier.repository';
import { OpenCashierSessionDto } from '../dto/open-cashier-session.dto';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
import { UserRepository } from '../../users/repositories/user.repository';

@Injectable()
export class OpenCashierUseCase {
  constructor(
    private readonly cashierRepository: CashierRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async execute(dto: OpenCashierSessionDto): Promise<CashierSessionEntity> {
    const user = await this.userRepository.findByUuid(dto.userId);
    if (!user) {
      throw new NotFoundException(`User with UUID ${dto.userId} not found`);
    }

    const activeSession = await this.cashierRepository.findActiveSession(
      user.id,
    );
    if (activeSession) {
      throw new ConflictException('User already has an open cashier session');
    }
    return this.cashierRepository.create({
      userId: user.id,
      openingBalance: dto.openingBalance,
    });
  }
}
