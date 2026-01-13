import { RegisterStockMovementUseCase } from './use-cases/register-stock-movement.use-case';
import { FindStockMovementByUuidUseCase } from './use-cases/find-stock-movement-by-uuid.use-case';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto';
import { StockRepository } from './repositories/stock.repository';
export declare class StockController {
    private readonly registerStockMovementUseCase;
    private readonly findStockMovementByUuidUseCase;
    private readonly stockRepository;
    constructor(registerStockMovementUseCase: RegisterStockMovementUseCase, findStockMovementByUuidUseCase: FindStockMovementByUuidUseCase, stockRepository: StockRepository);
    register(createStockMovementDto: CreateStockMovementDto): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/stock-movement.entity").StockMovementEntity>>;
    findAll(): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/stock-movement.entity").StockMovementEntity>[]>>;
    findOne(uuid: string): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/stock-movement.entity").StockMovementEntity>>;
    findByProduct(productUuid: string): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/stock-movement.entity").StockMovementEntity>[]>>;
}
