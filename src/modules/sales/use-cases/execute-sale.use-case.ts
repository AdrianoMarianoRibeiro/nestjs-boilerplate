import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { ArithmeticOperationUtil } from '../../../common/utils/arithmetic-operation.util';
import { CashierSessionEntity } from '../../cashier/entities/cashier-session.entity';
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
  CreateSaleItemDto,
  CreateSalePaymentDto,
  PaymentMethod,
} from '../dto/create-sale.dto';
import { SaleEntity } from '../entities/sale.entity';
import { SaleRepository } from '../repositories/sale.repository';
import { PaymentTotalValidator } from '../validators/payment-total.validator';
import { TermPaymentValidator } from '../validators/term-payment.validator';

interface LicenseContext {
  customerLicenseUuid: string;
  customerLicenseId: bigint;
}

interface SaleItemsAndTotal {
  saleItems: { productId: bigint; quantity: number; price: number }[];
  totalValue: number;
}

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
    const { customerLicenseUuid, customerLicenseId } =
      this.validateLicense(currentUser);

    const activeSession = await this.ensureActiveCashierSession(
      currentUser.id,
      customerLicenseId,
    );

    TermPaymentValidator.execute(dto);

    const customerId = await this.resolveCustomerId(
      dto.customerId,
      customerLicenseId,
    );

    const { saleItems, totalValue: itemsTotalValue } =
      await this.resolveSaleItemsAndTotal(dto.items, customerLicenseUuid);

    const discount = dto.discount ?? 0;

    if (discount < 0) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'O desconto não pode ser negativo',
      });
    }

    if (discount > itemsTotalValue) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'O desconto não pode ser maior que o valor total dos itens',
      });
    }

    const totalValue = ArithmeticOperationUtil.subtraction(
      itemsTotalValue,
      discount,
    );

    PaymentTotalValidator.execute(dto.payments, totalValue);

    const sale = await this.saleRepository.create({
      customerId,
      userId: currentUser.id,
      cashierSessionId: activeSession.id,
      totalValue,
      discount,
      items: saleItems,
      payments: dto.payments,
      customerLicenseId,
    });

    await this.registerStockMovements(dto.items, sale, currentUser);

    await this.createCustomerDebtIfTerm(
      sale,
      dto,
      customerId,
      customerLicenseId,
    );

    await this.recordDashboardMetrics(dto, sale, totalValue, customerLicenseId);

    return sale;
  }

  private validateLicense(currentUser: UserEntity): LicenseContext {
    const customerLicenseUuid = currentUser.customerLicenseUuid;
    const customerLicenseId = currentUser.customerLicenseId;

    if (!customerLicenseUuid || !customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    return { customerLicenseUuid, customerLicenseId };
  }

  private async ensureActiveCashierSession(
    userId: bigint,
    customerLicenseId: bigint,
  ): Promise<CashierSessionEntity> {
    const activeSession = await this.cashierRepository.findActiveSession(
      userId,
      customerLicenseId,
    );

    if (!activeSession) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'Usuário não possui uma sessão de caixa ativa',
      });
    }

    return activeSession;
  }

  private async resolveCustomerId(
    customerIdUuid: string | undefined,
    customerLicenseId: bigint,
  ): Promise<bigint | null> {
    if (!customerIdUuid) {
      return null;
    }

    const customer = await this.customerRepository.findByUuid(customerIdUuid);

    if (!customer) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Cliente com UUID ${customerIdUuid} não encontrado`,
      });
    }

    if (customer.customerLicenseId !== customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Cliente não pertence à mesma licença de cliente',
      });
    }

    return customer.id;
  }

  private async resolveSaleItemsAndTotal(
    items: CreateSaleItemDto[],
    customerLicenseUuid: string,
  ): Promise<SaleItemsAndTotal> {
    const saleItems: { productId: bigint; quantity: number; price: number }[] =
      [];
    let totalValue = 0;

    for (const item of items) {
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

    return { saleItems, totalValue };
  }

  private async registerStockMovements(
    items: CreateSaleItemDto[],
    sale: SaleEntity,
    currentUser: UserEntity,
  ): Promise<void> {
    for (const item of items) {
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
  }

  private async createCustomerDebtIfTerm(
    sale: SaleEntity,
    dto: CreateSaleDto,
    customerId: bigint | null,
    customerLicenseId: bigint,
  ): Promise<void> {
    const hasTermPayment = dto.payments.some(
      (payment: CreateSalePaymentDto) => payment.method === PaymentMethod.TERM,
    );

    if (!hasTermPayment || !customerId) {
      return;
    }

    const termPayment = dto.payments.find(
      (payment) => payment.method === PaymentMethod.TERM,
    )!;
    const totalTermAmount = termPayment.amount;
    const installmentsCount = termPayment.installments!;

    await this.customerDebtRepository.create({
      saleId: sale.id,
      customerId,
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

  private async recordDashboardMetrics(
    dto: CreateSaleDto,
    sale: SaleEntity,
    totalValue: number,
    customerLicenseId: bigint,
  ): Promise<void> {
    try {
      const hasTermPayment = dto.payments.some(
        (payment: CreateSalePaymentDto) =>
          payment.method === PaymentMethod.TERM,
      );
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
