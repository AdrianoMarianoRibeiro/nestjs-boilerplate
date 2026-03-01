import { HttpStatus } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { ArithmeticOperationUtil } from '../../../common/utils/arithmetic-operation.util';
import { CreateSalePaymentDto } from '../dto/create-sale.dto';

export abstract class PaymentTotalValidator {
  static execute(payments: CreateSalePaymentDto[], totalValue: number): void {
    const totalPayments = payments.reduce(
      (sum, payment) => ArithmeticOperationUtil.addition(sum, payment.amount),
      0,
    );

    if (totalPayments !== totalValue) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: `O valor total dos pagamentos (R$ ${totalPayments.toFixed(2)}) não corresponde ao valor total dos itens (R$ ${totalValue.toFixed(2)})`,
      });
    }
  }
}
