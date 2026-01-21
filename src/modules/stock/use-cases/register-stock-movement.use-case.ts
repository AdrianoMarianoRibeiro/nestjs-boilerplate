import { HttpStatus, Injectable } from '@nestjs/common';
import { StockRepository } from '../repositories/stock.repository';
import { ProductRepository } from '../../products/repositories/product.repository';
import {
  CreateStockMovementDto,
  StockMovementType,
} from '../dto/create-stock-movement.dto';
import { StockMovementEntity } from '../entities/stock-movement.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class RegisterStockMovementUseCase {
  constructor(
    private readonly stockRepository: StockRepository,
    private readonly productRepository: ProductRepository,
  ) {}

  async execute(
    dto: CreateStockMovementDto,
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

    const product = await this.productRepository.findByUuid(
      dto.productId,
      customerLicenseUuid,
    );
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
      customerLicenseUuid,
    });

    const quantityUpdate =
      dto.type === StockMovementType.IN ? dto.quantity : -dto.quantity;
    await this.productRepository.updateStock(
      product.uuid,
      customerLicenseUuid,
      quantityUpdate,
    );

    return movement;
  }
}
