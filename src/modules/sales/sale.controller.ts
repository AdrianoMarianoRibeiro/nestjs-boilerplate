import {
  Controller,
  Post,
  Body,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Query,
} from '@nestjs/common';
import { ExecuteSaleUseCase } from './use-cases/execute-sale.use-case';
import { CancelSaleUseCase } from './use-cases/cancel-sale.use-case';
import { GenerateReceiptUseCase } from './use-cases/generate-receipt.use-case';
import { FindSaleByUuidUseCase } from './use-cases/find-sale-by-uuid.use-case';
import { FindAllSalesUseCase } from './use-cases/find-all-sales.use-case';
import { FindPaymentMethodsUseCase } from './use-cases/find-payment-methods.use-case';
import { CreateSaleDto } from './dto/create-sale.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { UserEntity } from '../users/entities/user.entity';
import { SaleMapper } from './mappers/sale.mapper';
import {
  ApiCancelSale,
  ApiExecuteSale,
  ApiFindAllSales,
  ApiFindPaymentMethods,
  ApiFindSaleByUuid,
  ApiGenerateReceipt,
} from '../../common/decorators/docs/swagger/sales.decorator';
import { QueryDto } from '../../common/dtos/query.dto';
import { IResponse } from '../../common/interfaces/response.interface';
import { ResponseApiMapper } from '../../common/mappers/response-api.mapper';
import { PaginationMapper } from '../../common/mappers/pagination.mapper';
import { SaleEntity } from './entities/sale.entity';

@Roles('ADMIN', 'OPERATOR')
@Controller('sales')
export class SaleController {
  constructor(
    private readonly executeSaleUseCase: ExecuteSaleUseCase,
    private readonly cancelSaleUseCase: CancelSaleUseCase,
    private readonly generateReceiptUseCase: GenerateReceiptUseCase,
    private readonly findSaleByUuidUseCase: FindSaleByUuidUseCase,
    private readonly findAllSalesUseCase: FindAllSalesUseCase,
    private readonly findPaymentMethodsUseCase: FindPaymentMethodsUseCase,
  ) {}

  @ApiExecuteSale()
  @Post()
  async execute(
    @Body() createSaleDto: CreateSaleDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const sale = await this.executeSaleUseCase.execute(
      createSaleDto,
      currentUser,
    );
    return SaleMapper.toResponse(sale);
  }

  @ApiFindPaymentMethods()
  @Get('payment-methods')
  async findPaymentMethods(): Promise<IResponse<any>> {
    const methods = await this.findPaymentMethodsUseCase.execute();
    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: methods,
    });
  }

  @ApiCancelSale()
  @Delete(':uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  async cancel(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ): Promise<void> {
    await this.cancelSaleUseCase.execute(uuid, currentUser);
  }

  @ApiGenerateReceipt()
  @Get(':uuid/receipt')
  async getReceipt(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    return this.generateReceiptUseCase.execute(uuid, currentUser);
  }

  @ApiFindAllSales()
  @Get()
  async findAll(
    @Query() queryDto: QueryDto,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<any>> {
    const { sales, total } = await this.findAllSalesUseCase.executePaginated(
      queryDto,
      currentUser,
    );

    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        items: sales.map((sale: SaleEntity) => SaleMapper.toResponse(sale)),
        meta: PaginationMapper.calculateMeta(
          total,
          queryDto.page || 1,
          queryDto.limit || 10,
        ),
        _links: SaleMapper.toLinksDefault()._links,
      },
    });
  }

  @ApiFindSaleByUuid()
  @Get(':uuid')
  async findOne(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    const sale = await this.findSaleByUuidUseCase.execute(uuid, currentUser);
    return SaleMapper.toResponse(sale);
  }
}
