import { Controller, Get, Post, Body, Param, HttpStatus } from '@nestjs/common';
import { RegisterStockMovementUseCase } from './use-cases/register-stock-movement.use-case';
import { FindStockMovementByUuidUseCase } from './use-cases/find-stock-movement-by-uuid.use-case';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto';
import { StockRepository } from './repositories/stock.repository';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { UserEntity } from '../users/entities/user.entity';
import { StockMapper } from './mappers/stock.mapper';
import { CustomException } from '../../common/exceptions/custom.exception';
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
  async register(
    @Body() createStockMovementDto: CreateStockMovementDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const movement = await this.registerStockMovementUseCase.execute(
      createStockMovementDto,
      currentUser,
    );
    return StockMapper.toResponse(movement);
  }

  @ApiFindAllStockMovements()
  @Get('movements')
  async findAll(@AuthUser() currentUser: UserEntity) {
    if (!currentUser.customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }
    const movements = await this.stockRepository.findAll(
      currentUser.customerLicenseUuid!,
    );
    return StockMapper.toCollectionResponse(movements);
  }

  @ApiFindStockMovementByUuid()
  @Get('movements/:uuid')
  async findOne(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    const movement = await this.findStockMovementByUuidUseCase.execute(
      uuid,
      currentUser,
    );
    return StockMapper.toResponse(movement);
  }

  @ApiFindStockMovementsByProduct()
  @Get('movements/product/:productUuid')
  async findByProduct(
    @Param('productUuid') productUuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    if (!currentUser.customerLicenseUuid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }
    const movements = await this.stockRepository.findByProductUuid(
      productUuid,
      currentUser.customerLicenseUuid,
    );
    return StockMapper.toProductMovementsResponse(movements, productUuid);
  }
}
