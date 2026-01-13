import { SaleRepository } from '../repositories/sale.repository';
import { ProductRepository } from '../../products/repositories/product.repository';
import { CashierRepository } from '../../cashier/repositories/cashier.repository';
import { RegisterStockMovementUseCase } from '../../stock/use-cases/register-stock-movement.use-case';
import { CreateSaleDto } from '../dto/create-sale.dto';
import { SaleEntity } from '../entities/sale.entity';
import { UserRepository } from '../../users/repositories/user.repository';
import { CustomerRepository } from '../../customers/repositories/customer.repository';
export declare class ExecuteSaleUseCase {
    private readonly saleRepository;
    private readonly productRepository;
    private readonly cashierRepository;
    private readonly userRepository;
    private readonly customerRepository;
    private readonly registerStockMovementUseCase;
    constructor(saleRepository: SaleRepository, productRepository: ProductRepository, cashierRepository: CashierRepository, userRepository: UserRepository, customerRepository: CustomerRepository, registerStockMovementUseCase: RegisterStockMovementUseCase);
    execute(dto: CreateSaleDto): Promise<SaleEntity>;
}
