import { Injectable, NotFoundException } from '@nestjs/common';
import { StockRepository } from '../repositories/stock.repository';
import { StockMovementEntity } from '../entities/stock-movement.entity';

@Injectable()
export class FindStockMovementByUuidUseCase {
  constructor(private readonly stockRepository: StockRepository) {}

  async execute(uuid: string): Promise<StockMovementEntity> {
    const movement = await this.stockRepository.findByUuid(uuid);
    if (!movement) {
      throw new NotFoundException(`Stock movement with UUID ${uuid} not found`);
    }
    return movement;
  }
}
