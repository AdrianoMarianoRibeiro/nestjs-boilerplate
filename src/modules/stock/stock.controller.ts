import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { RegisterStockMovementUseCase } from './use-cases/register-stock-movement.use-case';
import { FindStockMovementByUuidUseCase } from './use-cases/find-stock-movement-by-uuid.use-case';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto';
import { StockRepository } from './repositories/stock.repository';
import { HateoasUtil } from '../../common/utils/hateoas.util';

@Controller('stock')
export class StockController {
  constructor(
    private readonly registerStockMovementUseCase: RegisterStockMovementUseCase,
    private readonly findStockMovementByUuidUseCase: FindStockMovementByUuidUseCase,
    private readonly stockRepository: StockRepository,
  ) {}

  @Post('movements')
  async register(@Body() dto: CreateStockMovementDto) {
    const movement = await this.registerStockMovementUseCase.execute(dto);
    return HateoasUtil.format(movement, [
      { rel: 'self', method: 'GET', href: `/stock/movements/${movement.uuid}` },
      { rel: 'all', method: 'GET', href: '/stock/movements' },
    ]);
  }

  @Get('movements')
  async findAll() {
    const movements = await this.stockRepository.findAll();
    return HateoasUtil.formatCollection(
      movements.map((m) =>
        HateoasUtil.format(m, [
          { rel: 'self', method: 'GET', href: `/stock/movements/${m.uuid}` },
        ]),
      ),
      [{ rel: 'create', method: 'POST', href: '/stock/movements' }],
    );
  }

  @Get('movements/:uuid')
  async findOne(@Param('uuid') uuid: string) {
    const movement = await this.findStockMovementByUuidUseCase.execute(uuid);
    return HateoasUtil.format(movement, [
      { rel: 'self', method: 'GET', href: `/stock/movements/${movement.uuid}` },
    ]);
  }

  @Get('movements/product/:productUuid')
  async findByProduct(@Param('productUuid') productUuid: string) {
    const movements = await this.stockRepository.findByProductUuid(productUuid);
    return HateoasUtil.formatCollection(
      movements.map((m) =>
        HateoasUtil.format(m, [
          { rel: 'self', method: 'GET', href: `/stock/movements/${m.uuid}` },
        ]),
      ),
      [{ rel: 'product', method: 'GET', href: `/products/${productUuid}` }],
    );
  }
}
