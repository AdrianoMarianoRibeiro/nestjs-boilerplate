import { HttpStatus, Injectable } from '@nestjs/common';
import { StockRepository } from '../repositories/stock.repository';
import { StockMovementEntity } from '../entities/stock-movement.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';

@Injectable()
export class FindStockMovementByUuidUseCase {
  constructor(private readonly stockRepository: StockRepository) {}

  async execute(uuid: string): Promise<StockMovementEntity> {
    const movement = await this.stockRepository.findByUuid(uuid);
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
