import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { RegisterStockMovementUseCase } from './use-cases/register-stock-movement.use-case';
import { FindStockMovementByUuidUseCase } from './use-cases/find-stock-movement-by-uuid.use-case';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto';
import { StockRepository } from './repositories/stock.repository';
import { Roles } from '../../common/decorators/roles.decorator';
import { StockMapper } from './mappers/stock.mapper';
import {
  ApiFindAllStockMovements,
  ApiFindStockMovementByUuid,
  ApiFindStockMovementsByProduct,
  ApiRegisterStockMovement,
} from '../../common/decorators/docs/swagger/stock.decorator';

@Roles('ADMIN', 'OPERATOR')
@Controller('stock')
export class StockController {
  constructor(
    private readonly registerStockMovementUseCase: RegisterStockMovementUseCase,
    private readonly findStockMovementByUuidUseCase: FindStockMovementByUuidUseCase,
    private readonly stockRepository: StockRepository,
  ) {}

  @ApiRegisterStockMovement()
  @Post('movements')
  async register(@Body() createStockMovementDto: CreateStockMovementDto) {
    const movement = await this.registerStockMovementUseCase.execute(
      createStockMovementDto,
    );
    return StockMapper.toResponse(movement);
  }

  @ApiFindAllStockMovements()
  @Get('movements')
  async findAll() {
    const movements = await this.stockRepository.findAll();
    return StockMapper.toCollectionResponse(movements);
  }

  @ApiFindStockMovementByUuid()
  @Get('movements/:uuid')
  async findOne(@Param('uuid') uuid: string) {
    const movement = await this.findStockMovementByUuidUseCase.execute(uuid);
    return StockMapper.toResponse(movement);
  }

  @ApiFindStockMovementsByProduct()
  @Get('movements/product/:productUuid')
  async findByProduct(@Param('productUuid') productUuid: string) {
    const movements = await this.stockRepository.findByProductUuid(productUuid);
    return StockMapper.toProductMovementsResponse(movements, productUuid);
  }
}
