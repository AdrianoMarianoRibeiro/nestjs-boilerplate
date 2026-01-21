import { HttpStatus, Injectable } from '@nestjs/common';
import { StockRepository } from '../repositories/stock.repository';
import { StockMovementEntity } from '../entities/stock-movement.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class FindStockMovementByUuidUseCase {
  constructor(private readonly stockRepository: StockRepository) {}

  async execute(
    uuid: string,
    currentUser: UserEntity,
  ): Promise<StockMovementEntity> {
    const customerLicenseUuid = currentUser.customerLicenseUuid;

    if (!customerLicenseUuid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const movement = await this.stockRepository.findByUuid(
      uuid,
      customerLicenseUuid,
    );
    if (!movement) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Movimentação de estoque com UUID ${uuid} não encontrada`,
      });
    }
    return movement;
  }
}
