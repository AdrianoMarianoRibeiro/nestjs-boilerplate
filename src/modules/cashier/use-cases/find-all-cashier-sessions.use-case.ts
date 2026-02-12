import { HttpStatus, Injectable } from '@nestjs/common';
import { CashierRepository } from '../repositories/cashier.repository';
import { CashierSessionEntity } from '../entities/cashier-session.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { QueryDto } from '../../../common/dtos';

@Injectable()
export class FindAllCashierSessionsUseCase {
  constructor(private readonly cashierRepository: CashierRepository) {}

  async executePaginated(
    queryDto: QueryDto,
    currentUser: UserEntity,
  ): Promise<{ sessions: CashierSessionEntity[]; total: number }> {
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

    const [sessions, total] = await Promise.all([
      this.cashierRepository.findAllPaginated(
        skip,
        limit,
        customerLicenseId,
        search,
      ),
      this.cashierRepository.count(customerLicenseId, search),
    ]);

    return { sessions, total };
  }
}
