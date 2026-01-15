import { ExecuteSaleUseCase } from './use-cases/execute-sale.use-case';
import { GenerateReceiptUseCase } from './use-cases/generate-receipt.use-case';
import { FindSaleByUuidUseCase } from './use-cases/find-sale-by-uuid.use-case';
import { CreateSaleDto } from './dto/create-sale.dto';
import { SaleRepository } from './repositories/sale.repository';
export declare class SaleController {
    private readonly executeSaleUseCase;
    private readonly generateReceiptUseCase;
    private readonly findSaleByUuidUseCase;
    private readonly saleRepository;
    constructor(executeSaleUseCase: ExecuteSaleUseCase, generateReceiptUseCase: GenerateReceiptUseCase, findSaleByUuidUseCase: FindSaleByUuidUseCase, saleRepository: SaleRepository);
    execute(createSaleDto: CreateSaleDto): Promise<{
        _links: Record<string, unknown>;
    }>;
    getReceipt(uuid: string): Promise<string>;
    findAll(): Promise<{
        items: {
            _links: Record<string, unknown>;
        }[];
        _links: Record<string, unknown>;
    }>;
    findOne(uuid: string): Promise<{
        _links: Record<string, unknown>;
    }>;
}
