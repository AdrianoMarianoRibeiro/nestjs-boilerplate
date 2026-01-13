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
    execute(createSaleDto: CreateSaleDto): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/sale.entity").SaleEntity>>;
    getReceipt(uuid: string): Promise<string>;
    findAll(): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/sale.entity").SaleEntity>[]>>;
    findOne(uuid: string): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/sale.entity").SaleEntity>>;
}
