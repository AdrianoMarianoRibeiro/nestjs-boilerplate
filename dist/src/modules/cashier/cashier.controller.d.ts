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
    open(dto: OpenCashierSessionDto): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/cashier-session.entity").CashierSessionEntity>>;
    close(uuid: string, dto: CloseCashierSessionDto): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/cashier-session.entity").CashierSessionEntity>>;
    findActive(userUuid: string): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/cashier-session.entity").CashierSessionEntity> | null>;
    findOne(uuid: string): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/cashier-session.entity").CashierSessionEntity> | null>;
}
