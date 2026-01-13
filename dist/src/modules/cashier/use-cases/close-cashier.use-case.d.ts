import { CashierRepository } from '../repositories/cashier.repository';
import { CloseCashierSessionDto } from '../dto/close-cashier-session.dto';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
export declare class CloseCashierUseCase {
    private readonly cashierRepository;
    constructor(cashierRepository: CashierRepository);
    execute(uuid: string, dto: CloseCashierSessionDto): Promise<CashierSessionEntity>;
}
