import { Controller, Get, HttpStatus, Query } from '@nestjs/common';
import {
  ApiGetDashboardSalesByPeriod,
  ApiGetDashboardSalesReport,
  ApiGetDashboardSummary,
  ApiGetDashboardTransactions,
} from '../../common/decorators/docs/swagger/dashboard.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { IResponse } from '../../common/interfaces/response.interface';
import { PaginationMapper } from '../../common/mappers/pagination.mapper';
import { ResponseApiMapper } from '../../common/mappers/response-api.mapper';
import { SaleEntity } from '../sales/entities/sale.entity';
import { SaleMapper } from '../sales/mappers/sale.mapper';
import { UserEntity } from '../users/entities/user.entity';
import { QueryDashboardSalesDto } from './dto/query-dashboard-sales.dto';
import { QueryDashboardSummaryDto } from './dto/query-dashboard-summary.dto';
import { QueryDashboardTransactionsDto } from './dto/query-dashboard-transactions.dto';
import { QuerySalesReportDto } from './dto/query-sales-report.dto';
import { DashboardTransactionEntity } from './entities/dashboard-transaction.entity';
import { DashboardSummaryMapper } from './mappers/dashboard-summary.mapper';
import { DashboardTransactionMapper } from './mappers/dashboard-transaction.mapper';
import { GetDashboardSalesByPeriodUseCase } from './use-cases/get-dashboard-sales-by-period.use-case';
import { GetDashboardSummaryUseCase } from './use-cases/get-dashboard-summary.use-case';
import { GetDashboardTransactionsUseCase } from './use-cases/get-dashboard-transactions.use-case';
import { GetSalesReportUseCase } from './use-cases/get-sales-report.use-case';
import { SalesReportMapper } from './mappers/sales-report.mapper';

@Controller('dashboard')
export class DashboardController {
  constructor(
    private readonly getDashboardSummaryUseCase: GetDashboardSummaryUseCase,
    private readonly getDashboardTransactionsUseCase: GetDashboardTransactionsUseCase,
    private readonly getDashboardSalesByPeriodUseCase: GetDashboardSalesByPeriodUseCase,
    private readonly getSalesReportUseCase: GetSalesReportUseCase,
  ) {}

  @ApiGetDashboardSummary()
  @Roles('ADMIN', 'OPERATOR')
  @Get('summary')
  async getSummary(
    @Query() queryDto: QueryDashboardSummaryDto,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<unknown>> {
    const periodSummary = await this.getDashboardSummaryUseCase.execute(
      queryDto,
      currentUser,
    );

    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: DashboardSummaryMapper.toResponse(periodSummary),
    });
  }

  @ApiGetDashboardTransactions()
  @Roles('ADMIN')
  @Get('transactions')
  async getTransactions(
    @Query() queryDto: QueryDashboardTransactionsDto,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<unknown>> {
    const { transactions, total } =
      await this.getDashboardTransactionsUseCase.executePaginated(
        queryDto,
        currentUser,
      );

    const meta = PaginationMapper.calculateMeta(
      total,
      queryDto.page ?? 1,
      queryDto.limit ?? 10,
    );

    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        items: transactions.map((transaction: DashboardTransactionEntity) =>
          DashboardTransactionMapper.toResponse(transaction),
        ),
        meta,
        _links: DashboardTransactionMapper.toLinksDefault()._links,
      },
    });
  }

  @ApiGetDashboardSalesByPeriod()
  @Roles('ADMIN', 'OPERATOR')
  @Get('sales')
  async getSalesByPeriod(
    @Query() queryDto: QueryDashboardSalesDto,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<unknown>> {
    const { sales, total } =
      await this.getDashboardSalesByPeriodUseCase.executePaginated(
        queryDto,
        currentUser,
      );

    const meta = PaginationMapper.calculateMeta(
      total,
      queryDto.page ?? 1,
      queryDto.limit ?? 10,
    );

    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        items: sales.map((sale: SaleEntity) => SaleMapper.toResponse(sale)),
        meta,
        _links: SaleMapper.toLinksDefault()._links,
      },
    });
  }

  @ApiGetDashboardSalesReport()
  @Roles('ADMIN', 'OPERATOR')
  @Get('reports/sales')
  async getSalesReport(
    @Query() queryDto: QuerySalesReportDto,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<unknown>> {
    const result = await this.getSalesReportUseCase.execute(
      queryDto,
      currentUser,
    );
    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: SalesReportMapper.toResponse(result),
    });
  }
}
