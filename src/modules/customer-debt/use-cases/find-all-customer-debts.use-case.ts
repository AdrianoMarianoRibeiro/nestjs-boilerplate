import { HttpStatus, Injectable } from '@nestjs/common';
import { QueryDto } from '../../../common/dtos';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { CustomerDebtEntity } from '../entities/customer-debt.entity';
import { CustomerDebtRepository } from '../repositories/customer-debt.repository';

@Injectable()
export class FindAllCustomerDebtsUseCase {
  constructor(
    private readonly customerDebtRepository: CustomerDebtRepository,
  ) {}

  async executePaginated(
    queryDto: QueryDto,
    currentUser: UserEntity,
  ): Promise<{ debts: CustomerDebtEntity[]; total: number }> {
    const customerLicenseId = currentUser.customerLicenseId;

    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const page = queryDto.page || 1;
    const limit = queryDto.limit || 10;
    const skip = (page - 1) * limit;
    const search = queryDto.search;

    const [debts, total] = await Promise.all([
      this.customerDebtRepository.findAllPaginated(
        skip,
        limit,
        customerLicenseId,
        search,
      ),
      this.customerDebtRepository.count(customerLicenseId, search),
    ]);

    return { debts, total };
  }
}
