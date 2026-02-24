import { Injectable } from '@nestjs/common';
import { PaymentMethod } from '../dto/create-sale.dto';
import { IPaymentMethod } from '../interfaces';

@Injectable()
export class FindPaymentMethodsUseCase {
  async execute(): Promise<IPaymentMethod[]> {
    return await Promise.resolve([
      { id: PaymentMethod.CASH, name: 'Dinheiro' },
      { id: PaymentMethod.CREDIT_CARD, name: 'Cartão de Crédito' },
      { id: PaymentMethod.DEBIT_CARD, name: 'Cartão de Débito' },
      { id: PaymentMethod.PIX, name: 'PIX' },
      { id: PaymentMethod.TERM, name: 'A Prazo (Fiado)' },
    ]);
  }
}
