import { Controller, Post, Body, Get, Param, HttpStatus } from '@nestjs/common';
import { ExecuteSaleUseCase } from './use-cases/execute-sale.use-case';
import { GenerateReceiptUseCase } from './use-cases/generate-receipt.use-case';
import { FindSaleByUuidUseCase } from './use-cases/find-sale-by-uuid.use-case';
import { CreateSaleDto } from './dto/create-sale.dto';
import { SaleRepository } from './repositories/sale.repository';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { UserEntity } from '../users/entities/user.entity';
import { SaleMapper } from './mappers/sale.mapper';
import { CustomException } from '../../common/exceptions/custom.exception';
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
  async findAll(@AuthUser() currentUser: UserEntity) {
    if (!currentUser.customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }
    const sales = await this.saleRepository.findAll(
      currentUser.customerLicenseId,
    );
    return SaleMapper.toCollectionResponse(sales);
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
