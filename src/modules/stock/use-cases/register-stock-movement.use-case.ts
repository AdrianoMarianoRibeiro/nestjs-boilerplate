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
import { UpsertDashboardSummaryUseCase } from '../../dashboard/use-cases/upsert-dashboard-summary.use-case';
import { RecordDashboardTransactionUseCase } from '../../dashboard/use-cases/record-dashboard-transaction.use-case';

@Injectable()
export class RegisterStockMovementUseCase {
  constructor(
    private readonly stockRepository: StockRepository,
    private readonly productRepository: ProductRepository,
    private readonly upsertDashboardSummaryUseCase: UpsertDashboardSummaryUseCase,
    private readonly recordDashboardTransactionUseCase: RecordDashboardTransactionUseCase,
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

    // Register dashboard metrics (fire-and-forget — falha nunca reverte a movimentação)
    try {
      const transactionType = dto.type === StockMovementType.IN ? 'STOCK_IN' : 'STOCK_OUT';

      await Promise.all([
        this.upsertDashboardSummaryUseCase.onStockMovement({
          customerLicenseId: movement.customerLicenseId,
          type:              dto.type as 'IN' | 'OUT',
          quantity:          dto.quantity,
        }),
        this.recordDashboardTransactionUseCase.execute({
          customerLicenseId: movement.customerLicenseId,
          type:              transactionType,
          referenceUuid:     movement.uuid,
          description:       dto.reason ?? `Movimentação de estoque: ${transactionType}`,
          metadata: {
            productUuid: product.uuid,
            productName: product.name,
            quantity:    dto.quantity,
            reason:      dto.reason,
          },
        }),
      ]);
    } catch {
      // Dashboard recording nunca bloqueia a operação principal
    }

    return movement;
  }
}
