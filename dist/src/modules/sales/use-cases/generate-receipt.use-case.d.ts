import { SaleRepository } from '../repositories/sale.repository';
export declare class GenerateReceiptUseCase {
    private readonly saleRepository;
    constructor(saleRepository: SaleRepository);
    execute(saleUuid: string): Promise<string>;
}
