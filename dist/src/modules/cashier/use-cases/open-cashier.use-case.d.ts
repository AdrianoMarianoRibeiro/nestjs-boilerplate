import { CashierRepository } from '../repositories/cashier.repository';
import { OpenCashierSessionDto } from '../dto/open-cashier-session.dto';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
import { UserRepository } from '../../users/repositories/user.repository';
export declare class OpenCashierUseCase {
    private readonly cashierRepository;
    private readonly userRepository;
    constructor(cashierRepository: CashierRepository, userRepository: UserRepository);
    execute(dto: OpenCashierSessionDto): Promise<CashierSessionEntity>;
}
