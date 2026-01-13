import { CashierRepository } from '../repositories/cashier.repository';
import { OpenCashierSessionDto } from '../dto/open-cashier-session.dto';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
export declare class OpenCashierUseCase {
    private readonly cashierRepository;
    constructor(cashierRepository: CashierRepository);
    execute(dto: OpenCashierSessionDto): Promise<CashierSessionEntity>;
}
