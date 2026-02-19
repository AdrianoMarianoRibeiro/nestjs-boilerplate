import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { ArithmeticOperationUtil } from '../../../common/utils/arithmetic-operation.util';
import { CashierRepository } from '../../cashier/repositories/cashier.repository';
import { CustomerDebtRepository } from '../../customer-debt/repositories/customer-debt.repository';
import { CustomerRepository } from '../../customers/repositories/customer.repository';
import { RecordDashboardTransactionUseCase } from '../../dashboard/use-cases/record-dashboard-transaction.use-case';
import { UpsertDashboardSummaryUseCase } from '../../dashboard/use-cases/upsert-dashboard-summary.use-case';
import { ProductRepository } from '../../products/repositories/product.repository';
import { StockMovementType } from '../../stock/dto/create-stock-movement.dto';
import { RegisterStockMovementUseCase } from '../../stock/use-cases/register-stock-movement.use-case';
import { UserEntity } from '../../users/entities/user.entity';
import {
  CreateSaleDto,
  CreateSalePaymentDto,
  PaymentMethod,
} from '../dto/create-sale.dto';
import { SaleEntity } from '../entities/sale.entity';
import { SaleRepository } from '../repositories/sale.repository';

@Injectable()
export class ExecuteSaleUseCase {
  constructor(
    private readonly saleRepository: SaleRepository,
    private readonly productRepository: ProductRepository,
    private readonly cashierRepository: CashierRepository,
    private readonly customerRepository: CustomerRepository,
    private readonly customerDebtRepository: CustomerDebtRepository,
    private readonly registerStockMovementUseCase: RegisterStockMovementUseCase,
    private readonly upsertDashboardSummaryUseCase: UpsertDashboardSummaryUseCase,
    private readonly recordDashboardTransactionUseCase: RecordDashboardTransactionUseCase,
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

    // 1. Check active cashier session
    const activeSession = await this.cashierRepository.findActiveSession(
      currentUser.id,
      customerLicenseId,
    );

    if (!activeSession) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'Usuário não possui uma sessão de caixa ativa',
      });
    }

    // 3. Validate TERM (fiado) business rules
    const hasTermPayment = dto.payments.some(
      (payment: CreateSalePaymentDto) => payment.method === PaymentMethod.TERM,
    );

    if (hasTermPayment) {
      if (!dto.customerId) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.BAD_REQUEST,
          data: 'Para vendas com pagamento a prazo (fiado), o cliente é obrigatório',
        });
      }

      const termPayments = dto.payments.filter(
        (payment: CreateSalePaymentDto) =>
          payment.method === PaymentMethod.TERM,
      );

      if (termPayments.length > 1) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.BAD_REQUEST,
          data: 'Apenas um pagamento a prazo (fiado) é permitido por venda',
        });
      }

      for (const payment of termPayments) {
        if (!payment.installments || payment.installments < 1) {
          throw new CustomException({
            message: 'Atenção!',
            statusCode: HttpStatus.BAD_REQUEST,
            data: 'Para pagamento a prazo (fiado), o número de parcelas é obrigatório e deve ser maior que zero',
          });
        }
      }
    }

    // 4. Check customer if provided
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

      if (customer.customerLicenseId !== customerLicenseId) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.FORBIDDEN,
          data: 'Cliente não pertence à mesma licença de cliente',
        });
      }

      customerId = customer.id;
    }

    // 5. Validate products and stock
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
      totalValue = ArithmeticOperationUtil.addition(
        totalValue,
        ArithmeticOperationUtil.multiplication(
          product.salePrice,
          item.quantity,
        ),
      );
    }

    // 6. Validate payment total matches items total
    const totalPayments = dto.payments.reduce(
      (sum, payment: CreateSalePaymentDto) =>
        ArithmeticOperationUtil.addition(sum, payment.amount),
      0,
    );

    if (totalPayments !== totalValue) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: `O valor total dos pagamentos (R$ ${totalPayments.toFixed(2)}) não corresponde ao valor total dos itens (R$ ${totalValue.toFixed(2)})`,
      });
    }

    // 7. Create Sale
    const sale = await this.saleRepository.create({
      customerId,
      userId: currentUser.id,
      cashierSessionId: activeSession.id,
      totalValue,
      items: saleItems,
      payments: dto.payments,
      customerLicenseId,
    });

    // 8. Update Stock (Register Stock Movement)
    for (const item of dto.items) {
      await this.registerStockMovementUseCase.execute(
        {
          productId: item.productId,
          type: StockMovementType.OUT,
          quantity: item.quantity,
          reason: `Venda ${sale.uuid}`,
        },
        currentUser,
      );
    }

    // 9. Create CustomerDebt + installments if TERM payment
    if (hasTermPayment) {
      const termPayment = dto.payments.find(
        (payment) => payment.method === PaymentMethod.TERM,
      )!;

      const totalTermAmount = termPayment.amount;
      const installmentsCount = termPayment.installments!;

      await this.customerDebtRepository.create({
        saleId: sale.id,
        customerId: customerId!,
        customerLicenseId,
        totalAmount: totalTermAmount,
        installmentsCount,
        installments: this.generateInstallments(
          totalTermAmount,
          installmentsCount,
          new Date(),
        ),
      });
    }

    // 10. Register dashboard metrics (fire-and-forget — falha nunca reverte a venda)
    try {
      const totalItemsSold = dto.items.reduce(
        (accumulator, item) => accumulator + item.quantity,
        0,
      );

      await Promise.all([
        this.upsertDashboardSummaryUseCase.onSaleCreated({
          customerLicenseId,
          totalSalesAmount: totalValue,
          payments: dto.payments.map((payment) => ({
            method: payment.method,
            amount: payment.amount,
          })),
          totalItemsSold,
        }),
        this.recordDashboardTransactionUseCase.execute({
          customerLicenseId,
          type: 'SALE_CREATED',
          referenceUuid: sale.uuid,
          amount: totalValue,
          description: `Venda criada com ${dto.items.length} produto(s)`,
          metadata: {
            itemsCount: dto.items.length,
            totalItems: totalItemsSold,
            paymentMethods: dto.payments.map((payment) => payment.method),
            hasDebt: hasTermPayment,
          },
        }),
      ]);

      if (hasTermPayment) {
        const termPayment = dto.payments.find(
          (payment) => payment.method === PaymentMethod.TERM,
        )!;

        await this.upsertDashboardSummaryUseCase.onDebtCreated({
          customerLicenseId,
          debtCreatedAmount: termPayment.amount,
        });
      }
    } catch {
      // Dashboard recording nunca bloqueia a operação principal
    }

    return sale;
  }

  private generateInstallments(
    totalAmount: number,
    installmentsCount: number,
    saleDate: Date,
  ): { installmentNumber: number; amount: number; dueDate: Date }[] {
    const installmentAmount = ArithmeticOperationUtil.division(
      totalAmount,
      installmentsCount,
    );
    const installments: {
      installmentNumber: number;
      amount: number;
      dueDate: Date;
    }[] = [];

    for (let index = 1; index <= installmentsCount; index++) {
      const dueDate = new Date(saleDate);
      dueDate.setDate(dueDate.getDate() + 30 * index);

      installments.push({
        installmentNumber: index,
        amount:
          index === installmentsCount
            ? ArithmeticOperationUtil.subtraction(
                totalAmount,
                ArithmeticOperationUtil.multiplication(
                  installmentAmount,
                  installmentsCount - 1,
                ),
              )
            : installmentAmount,
        dueDate,
      });
    }

    return installments;
  }
}
