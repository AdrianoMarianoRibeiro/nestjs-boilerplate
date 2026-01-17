import { HttpStatus, Injectable } from '@nestjs/common';
import { SaleRepository } from '../repositories/sale.repository';
import { SaleEntity } from '../entities/sale.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';

@Injectable()
export class FindSaleByUuidUseCase {
  constructor(private readonly saleRepository: SaleRepository) {}

  async execute(uuid: string): Promise<SaleEntity> {
    const sale = await this.saleRepository.findByUuid(uuid);
    if (!sale) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Venda com UUID ${uuid} não encontrada`,
      });
    }
    return sale;
  }
}
