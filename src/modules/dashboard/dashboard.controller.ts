import { Controller, Get, HttpStatus, Query } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { UserEntity } from '../users/entities/user.entity';
import { ResponseApiMapper } from '../../common/mappers/response-api.mapper';
import { PaginationMapper } from '../../common/mappers/pagination.mapper';
import { IResponse } from '../../common/interfaces/response.interface';
import { GetDashboardSummaryUseCase } from './use-cases/get-dashboard-summary.use-case';
import { GetDashboardTransactionsUseCase } from './use-cases/get-dashboard-transactions.use-case';
import { QueryDashboardSummaryDto } from './dto/query-dashboard-summary.dto';
import { QueryDashboardTransactionsDto } from './dto/query-dashboard-transactions.dto';
import { DashboardSummaryMapper } from './mappers/dashboard-summary.mapper';
import { DashboardTransactionMapper } from './mappers/dashboard-transaction.mapper';
import { DashboardTransactionEntity } from './entities/dashboard-transaction.entity';
import {
  ApiGetDashboardSummary,
  ApiGetDashboardTransactions,
} from '../../common/decorators/docs/swagger/dashboard.decorator';

@Controller('dashboard')
export class DashboardController {
  constructor(
    private readonly getDashboardSummaryUseCase: GetDashboardSummaryUseCase,
    private readonly getDashboardTransactionsUseCase: GetDashboardTransactionsUseCase,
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
}
