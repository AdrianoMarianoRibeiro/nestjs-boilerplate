import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SaleRepository } from '../repositories/sale.repository';
import { ProductRepository } from '../../products/repositories/product.repository';
import { CashierRepository } from '../../cashier/repositories/cashier.repository';
import { RegisterStockMovementUseCase } from '../../stock/use-cases/register-stock-movement.use-case';
import { CreateSaleDto } from '../dto/create-sale.dto';
import { SaleEntity } from '../entities/sale.entity';
import { StockMovementType } from '../../stock/dto/create-stock-movement.dto';

@Injectable()
export class ExecuteSaleUseCase {
  constructor(
    private readonly saleRepository: SaleRepository,
    private readonly productRepository: ProductRepository,
    private readonly cashierRepository: CashierRepository,
    private readonly registerStockMovementUseCase: RegisterStockMovementUseCase,
  ) {}

  async execute(dto: CreateSaleDto): Promise<SaleEntity> {
    // 1. Check active cashier session
    const activeSession = await this.cashierRepository.findActiveSession(
      dto.userId,
    );
    if (!activeSession) {
      throw new BadRequestException(
        'User does not have an active cashier session',
      );
    }

    // 2. Validate products and stock
    const saleItems: {
      productUuid: string;
      quantity: number;
      price: number;
    }[] = [];
    let totalValue = 0;

    for (const item of dto.items) {
      const product = await this.productRepository.findByUuid(item.productId);
      if (!product) {
        throw new NotFoundException(
          `Product with UUID ${item.productId} not found`,
        );
      }
      if (product.stockQuantity < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for product ${product.name}`,
        );
      }

      saleItems.push({
        productUuid: item.productId,
        quantity: item.quantity,
        price: product.salePrice,
      });
      totalValue += product.salePrice * item.quantity;
    }

    // 3. Create Sale
    const sale = await this.saleRepository.create({
      customerUuid: dto.customerId ?? null,
      userUuid: dto.userId,
      cashierSessionUuid: activeSession.uuid,
      totalValue,
      items: saleItems,
      payments: dto.payments,
    });

    // 4. Update Stock (Register Stock Movement)
    for (const item of dto.items) {
      await this.registerStockMovementUseCase.execute({
        productId: item.productId,
        type: StockMovementType.OUT,
        quantity: item.quantity,
        reason: `Sale ${sale.uuid}`,
      });
    }

    return sale;
  }
}
