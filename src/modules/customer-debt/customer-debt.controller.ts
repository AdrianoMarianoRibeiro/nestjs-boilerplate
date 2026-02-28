import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiFindAllCustomerDebts,
  ApiFindCustomerDebtByUuid,
  ApiPayInstallment,
  ApiPayInstallmentBatch,
} from '../../common/decorators/docs/swagger/customer-debt.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { QueryDto } from '../../common/dtos/query.dto';
import { IResponse } from '../../common/interfaces/response.interface';
import { PaginationMapper } from '../../common/mappers/pagination.mapper';
import { ResponseApiMapper } from '../../common/mappers/response-api.mapper';
import { UserEntity } from '../users/entities/user.entity';
import { PayInstallmentBatchDto } from './dto/pay-installment-batch.dto';
import { PayInstallmentDto } from './dto/pay-installment.dto';
import { CustomerDebtEntity } from './entities/customer-debt.entity';
import { CustomerDebtMapper } from './mappers/customer-debt.mapper';
import { FindAllCustomerDebtsUseCase } from './use-cases/find-all-customer-debts.use-case';
import { FindCustomerDebtByUuidUseCase } from './use-cases/find-customer-debt-by-uuid.use-case';
import { PayInstallmentBatchUseCase } from './use-cases/pay-installment-batch.use-case';
import { PayInstallmentUseCase } from './use-cases/pay-installment.use-case';

@Roles('ADMIN', 'OPERATOR')
@Controller('customer-debts')
export class CustomerDebtController {
  constructor(
    private readonly findAllCustomerDebtsUseCase: FindAllCustomerDebtsUseCase,
    private readonly findCustomerDebtByUuidUseCase: FindCustomerDebtByUuidUseCase,
    private readonly payInstallmentUseCase: PayInstallmentUseCase,
    private readonly payInstallmentBatchUseCase: PayInstallmentBatchUseCase,
  ) {}

  @ApiFindAllCustomerDebts()
  @Get()
  async findAll(
    @Query() queryDto: QueryDto,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<any>> {
    const { debts, total } =
      await this.findAllCustomerDebtsUseCase.executePaginated(
        queryDto,
        currentUser,
      );

    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        items: debts.map((debt: CustomerDebtEntity) =>
          CustomerDebtMapper.toResponse(debt),
        ),
        meta: PaginationMapper.calculateMeta(
          total,
          queryDto.page || 1,
          queryDto.limit || 10,
        ),
        _links: CustomerDebtMapper.toLinksDefault()._links,
      },
    });
  }

  @ApiFindCustomerDebtByUuid()
  @Get(':uuid')
  async findOne(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    const debt = await this.findCustomerDebtByUuidUseCase.execute(
      uuid,
      currentUser,
    );
    return CustomerDebtMapper.toResponse(debt);
  }

  @ApiPayInstallment()
  @Post('installments/pay')
  async payInstallment(
    @Body() dto: PayInstallmentDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const debt = await this.payInstallmentUseCase.execute(dto, currentUser);
    return CustomerDebtMapper.toResponse(debt);
  }

  @ApiPayInstallmentBatch()
  @Post('installments/pay-batch')
  async payInstallmentBatch(
    @Body() dto: PayInstallmentBatchDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const debts = await this.payInstallmentBatchUseCase.execute(
      dto,
      currentUser,
    );
    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        items: debts.map((debt: CustomerDebtEntity) =>
          CustomerDebtMapper.toResponse(debt),
        ),
        _links: CustomerDebtMapper.toLinksDefault()._links,
      },
    });
  }
}
