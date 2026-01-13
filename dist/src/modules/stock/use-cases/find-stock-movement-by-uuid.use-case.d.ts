import { StockRepository } from '../repositories/stock.repository';
import { StockMovementEntity } from '../entities/stock-movement.entity';
export declare class FindStockMovementByUuidUseCase {
    private readonly stockRepository;
    constructor(stockRepository: StockRepository);
    execute(uuid: string): Promise<StockMovementEntity>;
}
