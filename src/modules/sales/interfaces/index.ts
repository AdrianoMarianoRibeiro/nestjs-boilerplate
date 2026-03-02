import { PaymentMethod } from '../dto/create-sale.dto';

export interface IPaymentMethod {
  id: PaymentMethod;
  name: string;
  canBeInstallmented: boolean;
}
