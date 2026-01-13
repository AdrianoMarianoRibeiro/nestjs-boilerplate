import { SaleRepository } from '../repositories/sale.repository';
import { ProductRepository } from '../../products/repositories/product.repository';
import { CashierRepository } from '../../cashier/repositories/cashier.repository';
import { RegisterStockMovementUseCase } from '../../stock/use-cases/register-stock-movement.use-case';
import { CreateSaleDto } from '../dto/create-sale.dto';
import { SaleEntity } from '../entities/sale.entity';
export declare class ExecuteSaleUseCase {
    private readonly saleRepository;
    private readonly productRepository;
    private readonly cashierRepository;
    private readonly registerStockMovementUseCase;
    constructor(saleRepository: SaleRepository, productRepository: ProductRepository, cashierRepository: CashierRepository, registerStockMovementUseCase: RegisterStockMovementUseCase);
    execute(dto: CreateSaleDto): Promise<SaleEntity>;
}
