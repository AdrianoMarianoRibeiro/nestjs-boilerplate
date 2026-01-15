import { RegisterStockMovementUseCase } from './use-cases/register-stock-movement.use-case';
import { FindStockMovementByUuidUseCase } from './use-cases/find-stock-movement-by-uuid.use-case';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto';
import { StockRepository } from './repositories/stock.repository';
export declare class StockController {
    private readonly registerStockMovementUseCase;
    private readonly findStockMovementByUuidUseCase;
    private readonly stockRepository;
    constructor(registerStockMovementUseCase: RegisterStockMovementUseCase, findStockMovementByUuidUseCase: FindStockMovementByUuidUseCase, stockRepository: StockRepository);
    register(createStockMovementDto: CreateStockMovementDto): Promise<{
        _links: Record<string, unknown>;
    }>;
    findAll(): Promise<{
        items: {
            _links: Record<string, unknown>;
        }[];
        _links: Record<string, unknown>;
    }>;
    findOne(uuid: string): Promise<{
        _links: Record<string, unknown>;
    }>;
    findByProduct(productUuid: string): Promise<{
        items: {
            _links: Record<string, unknown>;
        }[];
        _links: Record<string, unknown>;
    }>;
}
