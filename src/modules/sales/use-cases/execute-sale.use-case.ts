import { HttpStatus, Injectable } from '@nestjs/common';
import { SaleRepository } from '../repositories/sale.repository';
import { ProductRepository } from '../../products/repositories/product.repository';
import { CashierRepository } from '../../cashier/repositories/cashier.repository';
import { RegisterStockMovementUseCase } from '../../stock/use-cases/register-stock-movement.use-case';
import { CreateSaleDto } from '../dto/create-sale.dto';
import { SaleEntity } from '../entities/sale.entity';
import { StockMovementType } from '../../stock/dto/create-stock-movement.dto';
import { UserRepository } from '../../users/repositories/user.repository';
import { CustomerRepository } from '../../customers/repositories/customer.repository';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class ExecuteSaleUseCase {
  constructor(
    private readonly saleRepository: SaleRepository,
    private readonly productRepository: ProductRepository,
    private readonly cashierRepository: CashierRepository,
    private readonly userRepository: UserRepository,
    private readonly customerRepository: CustomerRepository,
    private readonly registerStockMovementUseCase: RegisterStockMovementUseCase,
  ) {}

  async execute(
    dto: CreateSaleDto,
    currentUser: UserEntity,
  ): Promise<SaleEntity> {
    const customerLicenseUuid = currentUser.customerLicenseUuid;
    const customerLicenseId = currentUser.customerLicenseId;

    if (!customerLicenseUuid || !customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    // 1. Check user
    const user = await this.userRepository.findByUuid(dto.userId);
    if (!user) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Usuário com UUID ${dto.userId} não encontrado`,
      });
    }

    // Verify user belongs to same customer license
    if (user.customerLicenseUuid !== customerLicenseUuid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não pertence à mesma licença de cliente',
      });
    }

    // 2. Check active cashier session
    const activeSession = await this.cashierRepository.findActiveSession(
      user.id,
      customerLicenseId,
    );
    if (!activeSession) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'Usuário não possui uma sessão de caixa ativa',
      });
    }

    // 3. Check customer if provided
    let customerId: bigint | null = null;
    if (dto.customerId) {
      const customer = await this.customerRepository.findByUuid(dto.customerId);
      if (!customer) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.NOT_FOUND,
          data: `Cliente com UUID ${dto.customerId} não encontrado`,
        });
      }

      // Verify customer belongs to same customer license
      if (customer.customerLicenseId !== customerLicenseId) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.FORBIDDEN,
          data: 'Cliente não pertence à mesma licença de cliente',
        });
      }

      customerId = customer.id;
    }

    // 4. Validate products and stock
    const saleItems: {
      productId: bigint;
      quantity: number;
      price: number;
    }[] = [];
    let totalValue = 0;

    for (const item of dto.items) {
      const product = await this.productRepository.findByUuid(
        item.productId,
        customerLicenseUuid,
      );
      if (!product) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.NOT_FOUND,
          data: `Produto com UUID ${item.productId} não encontrado`,
        });
      }
      if (product.stockQuantity < item.quantity) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.BAD_REQUEST,
          data: `Estoque insuficiente para o produto ${product.name}`,
        });
      }

      saleItems.push({
        productId: product.id,
        quantity: item.quantity,
        price: product.salePrice,
      });
      totalValue += product.salePrice * item.quantity;
    }

    // 5. Create Sale
    const sale = await this.saleRepository.create({
      customerId,
      userId: user.id,
      cashierSessionId: activeSession.id,
      totalValue,
      items: saleItems,
      payments: dto.payments,
      customerLicenseId,
    });

    // 6. Update Stock (Register Stock Movement)
    for (const item of dto.items) {
      await this.registerStockMovementUseCase.execute(
        {
          productId: item.productId, // UseCase finds by UUID
          type: StockMovementType.OUT,
          quantity: item.quantity,
          reason: `Venda ${sale.uuid}`,
        },
        currentUser,
      );
    }

    return sale;
  }
}
