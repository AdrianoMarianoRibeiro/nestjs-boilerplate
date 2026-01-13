import { StockRepository } from '../repositories/stock.repository';
import { ProductRepository } from '../../products/repositories/product.repository';
import { CreateStockMovementDto } from '../dto/create-stock-movement.dto';
import { StockMovementEntity } from '../entities/stock-movement.entity';
export declare class RegisterStockMovementUseCase {
    private readonly stockRepository;
    private readonly productRepository;
    constructor(stockRepository: StockRepository, productRepository: ProductRepository);
    execute(dto: CreateStockMovementDto): Promise<StockMovementEntity>;
}
