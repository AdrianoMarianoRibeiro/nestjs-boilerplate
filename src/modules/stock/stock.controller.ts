import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { RegisterStockMovementUseCase } from './use-cases/register-stock-movement.use-case';
import { FindStockMovementByUuidUseCase } from './use-cases/find-stock-movement-by-uuid.use-case';
import { FindAllStockMovementsUseCase } from './use-cases/find-all-stock-movements.use-case';
import { FindStockMovementsByProductUseCase } from './use-cases/find-stock-movements-by-product.use-case';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { UserEntity } from '../users/entities/user.entity';
import { StockMapper } from './mappers/stock.mapper';
import {
  ApiFindAllStockMovements,
  ApiFindStockMovementByUuid,
  ApiFindStockMovementsByProduct,
  ApiRegisterStockMovement,
} from '../../common/decorators/docs/swagger/stock.decorator';
import { QueryDto } from '../../common/dtos/query.dto';
import { IResponse } from '../../common/interfaces/response.interface';
import { ResponseApiMapper } from '../../common/mappers/response-api.mapper';
import { PaginationMapper } from '../../common/mappers/pagination.mapper';
import { StockMovementEntity } from './entities/stock-movement.entity';

@Roles('ADMIN', 'OPERATOR')
@Controller('stock')
export class StockController {
  constructor(
    private readonly registerStockMovementUseCase: RegisterStockMovementUseCase,
    private readonly findStockMovementByUuidUseCase: FindStockMovementByUuidUseCase,
    private readonly findAllStockMovementsUseCase: FindAllStockMovementsUseCase,
    private readonly findStockMovementsByProductUseCase: FindStockMovementsByProductUseCase,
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
  async findAll(
    @Query() queryDto: QueryDto,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<any>> {
    const { movements, total } =
      await this.findAllStockMovementsUseCase.executePaginated(
        queryDto,
        currentUser,
      );

    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        items: movements.map((movement: StockMovementEntity) =>
          StockMapper.toResponse(movement),
        ),
        meta: PaginationMapper.calculateMeta(
          total,
          queryDto.page || 1,
          queryDto.limit || 10,
        ),
        _links: StockMapper.toLinksDefault()._links,
      },
    });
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
    const movements = await this.findStockMovementsByProductUseCase.execute(
      productUuid,
      currentUser,
    );
    return StockMapper.toProductMovementsResponse(movements, productUuid);
  }
}
