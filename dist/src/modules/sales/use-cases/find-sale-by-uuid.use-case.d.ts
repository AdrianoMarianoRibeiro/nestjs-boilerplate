import { SaleRepository } from '../repositories/sale.repository';
import { SaleEntity } from '../entities/sale.entity';
export declare class FindSaleByUuidUseCase {
    private readonly saleRepository;
    constructor(saleRepository: SaleRepository);
    execute(uuid: string): Promise<SaleEntity>;
}
