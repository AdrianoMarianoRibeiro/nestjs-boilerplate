import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { ExecuteSaleUseCase } from './use-cases/execute-sale.use-case';
import { GenerateReceiptUseCase } from './use-cases/generate-receipt.use-case';
import { FindSaleByUuidUseCase } from './use-cases/find-sale-by-uuid.use-case';
import { CreateSaleDto } from './dto/create-sale.dto';
import { SaleRepository } from './repositories/sale.repository';
import { Roles } from '../../common/decorators/roles.decorator';
import { SaleMapper } from './mappers/sale.mapper';
import {
  ApiExecuteSale,
  ApiFindAllSales,
  ApiFindSaleByUuid,
  ApiGenerateReceipt,
} from '../../common/decorators/docs/swagger/sales.decorator';

@Roles('ADMIN', 'OPERATOR')
@Controller('sales')
export class SaleController {
  constructor(
    private readonly executeSaleUseCase: ExecuteSaleUseCase,
    private readonly generateReceiptUseCase: GenerateReceiptUseCase,
    private readonly findSaleByUuidUseCase: FindSaleByUuidUseCase,
    private readonly saleRepository: SaleRepository,
  ) {}

  @ApiExecuteSale()
  @Post()
  async execute(@Body() createSaleDto: CreateSaleDto) {
    const sale = await this.executeSaleUseCase.execute(createSaleDto);
    return SaleMapper.toResponse(sale);
  }

  @ApiGenerateReceipt()
  @Get(':uuid/receipt')
  async getReceipt(@Param('uuid') uuid: string) {
    return this.generateReceiptUseCase.execute(uuid);
  }

  @ApiFindAllSales()
  @Get()
  async findAll() {
    const sales = await this.saleRepository.findAll();
    return SaleMapper.toCollectionResponse(sales);
  }

  @ApiFindSaleByUuid()
  @Get(':uuid')
  async findOne(@Param('uuid') uuid: string) {
    const sale = await this.findSaleByUuidUseCase.execute(uuid);
    return SaleMapper.toResponse(sale);
  }
}
