import { HttpStatus, Injectable } from '@nestjs/common';
import { SaleRepository } from '../../sales/repositories/sale.repository';
import { SaleEntity } from '../../sales/entities/sale.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { QueryDashboardSalesDto } from '../dto/query-dashboard-sales.dto';

@Injectable()
export class GetDashboardSalesByPeriodUseCase {
  constructor(private readonly saleRepository: SaleRepository) {}

  async executePaginated(
    dto: QueryDashboardSalesDto,
    currentUser: UserEntity,
  ): Promise<{ sales: SaleEntity[]; total: number }> {
    const customerLicenseId = currentUser.customerLicenseId;

    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const page = dto.page ?? 1;
    const limit = dto.limit ?? 10;
    const skip = (page - 1) * limit;

    const startDate = dto.startDate
      ? new Date(dto.startDate + 'T00:00:00.000Z')
      : undefined;
    const endDate = dto.endDate
      ? new Date(dto.endDate + 'T23:59:59.999Z')
      : undefined;

    const [sales, total] = await Promise.all([
      this.saleRepository.findAllByPeriodPaginated(
        skip,
        limit,
        customerLicenseId,
        startDate,
        endDate,
        dto.search,
      ),
      this.saleRepository.countByPeriod(
        customerLicenseId,
        startDate,
        endDate,
        dto.search,
      ),
    ]);

    return { sales, total };
  }
}

