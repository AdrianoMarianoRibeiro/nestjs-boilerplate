import { Injectable, NotFoundException } from '@nestjs/common';
import { SaleRepository } from '../repositories/sale.repository';
import { SaleEntity } from '../entities/sale.entity';

@Injectable()
export class FindSaleByUuidUseCase {
  constructor(private readonly saleRepository: SaleRepository) {}

  async execute(uuid: string): Promise<SaleEntity> {
    const sale = await this.saleRepository.findByUuid(uuid);
    if (!sale) {
      throw new NotFoundException(`Sale with UUID ${uuid} not found`);
    }
    return sale;
  }
}
