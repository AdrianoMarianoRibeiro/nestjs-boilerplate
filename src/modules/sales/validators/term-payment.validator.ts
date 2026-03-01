import { HttpStatus } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import {
  CreateSaleDto,
  CreateSalePaymentDto,
  PaymentMethod,
} from '../dto/create-sale.dto';

export abstract class TermPaymentValidator {
  static execute(dto: CreateSaleDto): void {
    const hasTermPayment = dto.payments.some(
      (payment: CreateSalePaymentDto) => payment.method === PaymentMethod.TERM,
    );

    if (!hasTermPayment) {
      return;
    }

    if (!dto.customerId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'Para vendas com pagamento a prazo (fiado), o cliente é obrigatório',
      });
    }

    const termPayments = dto.payments.filter(
      (payment: CreateSalePaymentDto) => payment.method === PaymentMethod.TERM,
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
}
