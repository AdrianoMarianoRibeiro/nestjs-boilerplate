import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { ExecuteSaleUseCase } from './use-cases/execute-sale.use-case';
import { GenerateReceiptUseCase } from './use-cases/generate-receipt.use-case';
import { FindSaleByUuidUseCase } from './use-cases/find-sale-by-uuid.use-case';
import { CreateSaleDto } from './dto/create-sale.dto';
import { SaleRepository } from './repositories/sale.repository';
import { HateoasUtil } from '../../common/utils/hateoas.util';

@Controller('sales')
export class SaleController {
  constructor(
    private readonly executeSaleUseCase: ExecuteSaleUseCase,
    private readonly generateReceiptUseCase: GenerateReceiptUseCase,
    private readonly findSaleByUuidUseCase: FindSaleByUuidUseCase,
    private readonly saleRepository: SaleRepository,
  ) {}

  @Post()
  async execute(@Body() dto: CreateSaleDto) {
    const sale = await this.executeSaleUseCase.execute(dto);
    return HateoasUtil.format(sale, [
      { rel: 'self', method: 'GET', href: `/sales/${sale.uuid}` },
      { rel: 'receipt', method: 'GET', href: `/sales/${sale.uuid}/receipt` },
      { rel: 'all', method: 'GET', href: '/sales' },
    ]);
  }

  @Get(':uuid/receipt')
  async getReceipt(@Param('uuid') uuid: string) {
    const receipt = await this.generateReceiptUseCase.execute(uuid);
    return receipt;
  }

  @Get()
  async findAll() {
    const sales = await this.saleRepository.findAll();
    return HateoasUtil.formatCollection(
      sales.map((sale) =>
        HateoasUtil.format(sale, [
          { rel: 'self', method: 'GET', href: `/sales/${sale.uuid}` },
        ]),
      ),
      [{ rel: 'create', method: 'POST', href: '/sales' }],
    );
  }

  @Get(':uuid')
  async findOne(@Param('uuid') uuid: string) {
    const sale = await this.findSaleByUuidUseCase.execute(uuid);
    return HateoasUtil.format(sale, [
      { rel: 'self', method: 'GET', href: `/sales/${sale.uuid}` },
      { rel: 'receipt', method: 'GET', href: `/sales/${sale.uuid}/receipt` },
      { rel: 'all', method: 'GET', href: '/sales' },
    ]);
  }
}
