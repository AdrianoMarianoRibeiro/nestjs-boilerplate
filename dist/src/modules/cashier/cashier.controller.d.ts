import { OpenCashierUseCase } from './use-cases/open-cashier.use-case';
import { CloseCashierUseCase } from './use-cases/close-cashier.use-case';
import { OpenCashierSessionDto } from './dto/open-cashier-session.dto';
import { CloseCashierSessionDto } from './dto/close-cashier-session.dto';
import { CashierRepository } from './repositories/cashier.repository';
export declare class CashierController {
    private readonly openCashierUseCase;
    private readonly closeCashierUseCase;
    private readonly cashierRepository;
    constructor(openCashierUseCase: OpenCashierUseCase, closeCashierUseCase: CloseCashierUseCase, cashierRepository: CashierRepository);
    open(openCashierSessionDto: OpenCashierSessionDto): Promise<{
        _links: Record<string, unknown>;
    }>;
    close(uuid: string, closeCashierSessionDto: CloseCashierSessionDto): Promise<{
        _links: Record<string, unknown>;
    }>;
    findOne(uuid: string): Promise<{
        _links: Record<string, unknown>;
    } | null>;
}
