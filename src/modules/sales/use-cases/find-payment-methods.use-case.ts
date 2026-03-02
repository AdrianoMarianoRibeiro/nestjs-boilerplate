import { Injectable } from '@nestjs/common';
import { PaymentMethod } from '../dto/create-sale.dto';
import { IPaymentMethod } from '../interfaces';

@Injectable()
export class FindPaymentMethodsUseCase {
  async execute(): Promise<IPaymentMethod[]> {
    return await Promise.resolve([
      { id: PaymentMethod.CASH, name: 'Dinheiro', canBeInstallmented: false },
      {
        id: PaymentMethod.CREDIT_CARD,
        name: 'Crédito',
        canBeInstallmented: true,
      },
      {
        id: PaymentMethod.DEBIT_CARD,
        name: 'Débito',
        canBeInstallmented: false,
      },
      { id: PaymentMethod.PIX, name: 'PIX', canBeInstallmented: false },
      { id: PaymentMethod.TERM, name: 'A Prazo', canBeInstallmented: true },
    ]);
  }
}
