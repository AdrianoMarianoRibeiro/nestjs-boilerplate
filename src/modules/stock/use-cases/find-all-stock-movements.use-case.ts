import { HttpStatus, Injectable } from '@nestjs/common';
import { StockRepository } from '../repositories/stock.repository';
import { StockMovementEntity } from '../entities/stock-movement.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { QueryDto } from '../../../common/dtos';

@Injectable()
export class FindAllStockMovementsUseCase {
  constructor(private readonly stockRepository: StockRepository) {}

  async execute(currentUser: UserEntity): Promise<StockMovementEntity[]> {
    const customerLicenseUuid = currentUser.customerLicenseUuid;

    if (!customerLicenseUuid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    return this.stockRepository.findAll(customerLicenseUuid);
  }

  async executePaginated(
    queryDto: QueryDto,
    currentUser: UserEntity,
  ): Promise<{ movements: StockMovementEntity[]; total: number }> {
    const customerLicenseUuid = currentUser.customerLicenseUuid;

    if (!customerLicenseUuid) {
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

    const [movements, total] = await Promise.all([
      this.stockRepository.findAllPaginated(
        skip,
        limit,
        customerLicenseUuid,
        search,
      ),
      this.stockRepository.count(customerLicenseUuid, search),
    ]);

    return { movements, total };
  }
}
