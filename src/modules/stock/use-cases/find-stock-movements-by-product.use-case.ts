import { HttpStatus, Injectable } from '@nestjs/common';
import { StockRepository } from '../repositories/stock.repository';
import { StockMovementEntity } from '../entities/stock-movement.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class FindStockMovementsByProductUseCase {
  constructor(private readonly stockRepository: StockRepository) {}

  async execute(
    productUuid: string,
    currentUser: UserEntity,
  ): Promise<StockMovementEntity[]> {
    const customerLicenseUuid = currentUser.customerLicenseUuid;

    if (!customerLicenseUuid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    return this.stockRepository.findByProductUuid(
      productUuid,
      customerLicenseUuid,
    );
  }
}
