import { HttpStatus, Injectable } from '@nestjs/common';
import { DashboardTransactionRepository } from '../repositories/dashboard-transaction.repository';
import { DashboardTransactionEntity } from '../entities/dashboard-transaction.entity';
import { QueryDashboardTransactionsDto } from '../dto/query-dashboard-transactions.dto';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class GetDashboardTransactionsUseCase {
  constructor(
    private readonly dashboardTransactionRepository: DashboardTransactionRepository,
  ) {}

  async executePaginated(
    dto: QueryDashboardTransactionsDto,
    currentUser: UserEntity,
  ): Promise<{ transactions: DashboardTransactionEntity[]; total: number }> {
    const customerLicenseId = currentUser.customerLicenseId;

    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const page  = dto.page  ?? 1;
    const limit = dto.limit ?? 10;
    const skip  = (page - 1) * limit;

    const startDate = dto.startDate
      ? new Date(dto.startDate + 'T00:00:00.000Z')
      : undefined;
    const endDate = dto.endDate
      ? new Date(dto.endDate + 'T23:59:59.999Z')
      : undefined;

    const [transactions, total] = await Promise.all([
      this.dashboardTransactionRepository.findAllPaginated(
        skip,
        limit,
        customerLicenseId,
        dto.type,
        startDate,
        endDate,
      ),
      this.dashboardTransactionRepository.count(
        customerLicenseId,
        dto.type,
        startDate,
        endDate,
      ),
    ]);

    return { transactions, total };
  }
}
