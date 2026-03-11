import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiCreateCustomerDebtWithoutSale,
  ApiFindAccountsReceivable,
  ApiFindAllCustomerDebts,
  ApiFindCustomerDebtByUuid,
  ApiFindInstallmentsDueNextDays,
  ApiFindPaymentHistory,
  ApiFindReceivablesByDueDateReport,
  ApiPayInstallment,
  ApiPayInstallmentBatch,
  ApiRegisterDebtPayment,
  ApiRegisterPaymentForCustomer,
} from '../../common/decorators/docs/swagger/customer-debt.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { QueryDto } from '../../common/dtos/query.dto';
import { IResponse } from '../../common/interfaces/response.interface';
import { PaginationMapper } from '../../common/mappers/pagination.mapper';
import { ResponseApiMapper } from '../../common/mappers/response-api.mapper';
import { UserEntity } from '../users/entities/user.entity';
import { AccountsReceivableQueryDto } from './dto/accounts-receivable-query.dto';
import { CreateCustomerDebtWithoutSaleDto } from './dto/create-customer-debt-without-sale.dto';
import { QueryInstallmentsDueNextDaysDto } from './dto/query-installments-due-next-days.dto';
import { QueryReceivablesByDueDateDto } from './dto/query-receivables-by-due-date.dto';
import { PayInstallmentBatchDto } from './dto/pay-installment-batch.dto';
import { PayInstallmentDto } from './dto/pay-installment.dto';
import { RegisterDebtPaymentDto } from './dto/register-debt-payment.dto';
import { RegisterPaymentForCustomerDto } from './dto/register-payment-for-customer.dto';
import { CustomerDebtEntity } from './entities/customer-debt.entity';
import { CustomerDebtMapper } from './mappers/customer-debt.mapper';
import { CreateCustomerDebtWithoutSaleUseCase } from './use-cases/create-customer-debt-without-sale.use-case';
import { FindAccountsReceivableUseCase } from './use-cases/find-accounts-receivable.use-case';
import { FindAllCustomerDebtsUseCase } from './use-cases/find-all-customer-debts.use-case';
import { FindInstallmentsDueNextDaysUseCase } from './use-cases/find-installments-due-next-days.use-case';
import { FindReceivablesByDueDateReportUseCase } from './use-cases/find-receivables-by-due-date-report.use-case';
import { FindCustomerDebtByUuidUseCase } from './use-cases/find-customer-debt-by-uuid.use-case';
import { GetPaymentHistoryUseCase } from './use-cases/get-payment-history.use-case';
import { PayInstallmentBatchUseCase } from './use-cases/pay-installment-batch.use-case';
import { PayInstallmentUseCase } from './use-cases/pay-installment.use-case';
import { RegisterDebtPaymentUseCase } from './use-cases/register-debt-payment.use-case';
import { RegisterPaymentForCustomerUseCase } from './use-cases/register-payment-for-customer.use-case';

@Roles('ADMIN', 'OPERATOR')
@Controller('customer-debts')
export class CustomerDebtController {
  constructor(
    private readonly createCustomerDebtWithoutSaleUseCase: CreateCustomerDebtWithoutSaleUseCase,
    private readonly registerDebtPaymentUseCase: RegisterDebtPaymentUseCase,
    private readonly findAllCustomerDebtsUseCase: FindAllCustomerDebtsUseCase,
    private readonly findAccountsReceivableUseCase: FindAccountsReceivableUseCase,
    private readonly registerPaymentForCustomerUseCase: RegisterPaymentForCustomerUseCase,
    private readonly findReceivablesByDueDateReportUseCase: FindReceivablesByDueDateReportUseCase,
    private readonly findInstallmentsDueNextDaysUseCase: FindInstallmentsDueNextDaysUseCase,
    private readonly findCustomerDebtByUuidUseCase: FindCustomerDebtByUuidUseCase,
    private readonly getPaymentHistoryUseCase: GetPaymentHistoryUseCase,
    private readonly payInstallmentUseCase: PayInstallmentUseCase,
    private readonly payInstallmentBatchUseCase: PayInstallmentBatchUseCase,
  ) {}

  @ApiFindAccountsReceivable()
  @Get('accounts-receivable')
  async findAccountsReceivable(
    @Query() queryDto: AccountsReceivableQueryDto,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<any>> {
    const { items, total } =
      await this.findAccountsReceivableUseCase.executePaginated(
        queryDto,
        currentUser,
      );

    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        items: items.map((item) => ({
          customer: CustomerDebtMapper.toCustomerResponse(item.customer),
          debts: item.debts.map((debt: CustomerDebtEntity) =>
            CustomerDebtMapper.toResponseWithoutCustomer(debt),
          ),
        })),
        meta: PaginationMapper.calculateMeta(
          total,
          queryDto.page || 1,
          queryDto.limit || 10,
        ),
        _links: CustomerDebtMapper.toLinksDefault()._links,
      },
    });
  }

  @ApiRegisterPaymentForCustomer()
  @Patch('accounts-receivable/payments')
  @HttpCode(HttpStatus.OK)
  async registerPaymentForCustomer(
    @Body() dto: RegisterPaymentForCustomerDto,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<unknown>> {
    const result = await this.registerPaymentForCustomerUseCase.execute(
      dto,
      currentUser,
    );
    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        applied: result.applied.map((item) => ({
          debt: CustomerDebtMapper.toResponse(item.debt),
          amountApplied: item.amountApplied,
        })),
        totalApplied: result.totalApplied,
        remainingAmount: result.remainingAmount,
      },
    });
  }

  @ApiFindReceivablesByDueDateReport()
  @Get('reports/by-due-date')
  async getReceivablesByDueDateReport(
    @Query() queryDto: QueryReceivablesByDueDateDto,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<unknown>> {
    const result = await this.findReceivablesByDueDateReportUseCase.execute(
      queryDto,
      currentUser,
    );
    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        items: result.items.map(({ installment, debt }) =>
          CustomerDebtMapper.toInstallmentReportItem(installment, debt),
        ),
        summary: {
          totalAmount: result.totalAmount,
          totalCount: result.totalCount,
          byDueDate: result.byDueDate,
        },
        _links: CustomerDebtMapper.toLinksDefault()._links,
      },
    });
  }

  @ApiFindInstallmentsDueNextDays()
  @Get('reports/due-next-days')
  async getInstallmentsDueNextDays(
    @Query() queryDto: QueryInstallmentsDueNextDaysDto,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<unknown>> {
    const result = await this.findInstallmentsDueNextDaysUseCase.execute(
      queryDto,
      currentUser,
    );
    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        items: result.items.map(({ installment, debt }) =>
          CustomerDebtMapper.toInstallmentReportItem(installment, debt),
        ),
        summary: {
          totalAmount: result.totalAmount,
          totalCount: result.totalCount,
          fromDate: result.fromDate,
          toDate: result.toDate,
          days: result.days,
        },
        _links: CustomerDebtMapper.toLinksDefault()._links,
      },
    });
  }

  @ApiCreateCustomerDebtWithoutSale()
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateCustomerDebtWithoutSaleDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const debt = await this.createCustomerDebtWithoutSaleUseCase.execute(
      dto,
      currentUser,
    );
    return CustomerDebtMapper.toResponse(debt);
  }

  @ApiRegisterDebtPayment()
  @Patch(':uuid/payments')
  @HttpCode(HttpStatus.OK)
  async registerPayment(
    @Param('uuid') uuid: string,
    @Body() dto: RegisterDebtPaymentDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const { debt, paymentHistory } =
      await this.registerDebtPaymentUseCase.execute(uuid, dto, currentUser);
    return CustomerDebtMapper.toResponse(debt, paymentHistory);
  }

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

  @ApiFindPaymentHistory()
  @Get(':uuid/payment-history')
  async getPaymentHistory(
    @Param('uuid') customerUuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    const paymentHistory = await this.getPaymentHistoryUseCase.execute(
      customerUuid,
      currentUser,
    );
    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        items: paymentHistory,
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
    const { debt, paymentHistory } =
      await this.findCustomerDebtByUuidUseCase.execute(uuid, currentUser);
    return CustomerDebtMapper.toResponse(debt, paymentHistory);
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
