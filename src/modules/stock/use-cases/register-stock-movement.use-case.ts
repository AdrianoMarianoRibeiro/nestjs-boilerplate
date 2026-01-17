import { HttpStatus, Injectable } from '@nestjs/common';
import { StockRepository } from '../repositories/stock.repository';
import { ProductRepository } from '../../products/repositories/product.repository';
import {
  CreateStockMovementDto,
  StockMovementType,
} from '../dto/create-stock-movement.dto';
import { StockMovementEntity } from '../entities/stock-movement.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';

@Injectable()
export class RegisterStockMovementUseCase {
  constructor(
    private readonly stockRepository: StockRepository,
    private readonly productRepository: ProductRepository,
  ) {}

  async execute(dto: CreateStockMovementDto): Promise<StockMovementEntity> {
    const product = await this.productRepository.findByUuid(dto.productId);
    if (!product) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Produto com UUID ${dto.productId} não encontrado`,
      });
    }

    const movement = await this.stockRepository.create({
      productId: product.id,
      type: dto.type as 'IN' | 'OUT',
      quantity: dto.quantity,
      reason: dto.reason,
    });

    const quantityUpdate =
      dto.type === StockMovementType.IN ? dto.quantity : -dto.quantity;
    await this.productRepository.updateStock(product.uuid, quantityUpdate);

    return movement;
  }
}
