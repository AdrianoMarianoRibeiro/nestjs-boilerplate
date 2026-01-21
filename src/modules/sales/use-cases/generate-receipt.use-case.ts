import { HttpStatus, Injectable } from '@nestjs/common';
import { SaleRepository } from '../repositories/sale.repository';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class GenerateReceiptUseCase {
  constructor(private readonly saleRepository: SaleRepository) {}

  async execute(saleUuid: string, currentUser: UserEntity): Promise<string> {
    const customerLicenseId = currentUser.customerLicenseId;

    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const sale = await this.saleRepository.findByUuid(
      saleUuid,
      customerLicenseId,
    );
    if (!sale) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Venda não encontrada',
      });
    }

    const lines: string[] = [];
    lines.push('================================');
    lines.push('       CLOTHING STORE API       ');
    lines.push('================================');
    lines.push(`Date: ${sale.createdAt.toLocaleString()}`);
    lines.push(`Sale ID: ${sale.uuid.substring(0, 8)}`);
    // Note: Operator and Customer names would require additional includes or lookups
    lines.push('--------------------------------');
    lines.push('ITEM        QTY    PRICE   TOTAL');

    sale.items?.forEach((saleItem) => {
      // In a real app we'd need the product name here,
      // which might require including it in the repository query
      const name = 'Item'.padEnd(10);
      const qty = saleItem.quantity.toString().padStart(5);
      const price = saleItem.price.toFixed(2).padStart(8);
      const total = (saleItem.quantity * saleItem.price).toFixed(2).padStart(8);
      lines.push(`${name} ${qty} ${price} ${total}`);
    });

    lines.push('--------------------------------');
    lines.push(
      `TOTAL:            $ ${sale.totalValue.toFixed(2).padStart(10)}`,
    );
    lines.push('--------------------------------');
    lines.push('PAYMENTS:');
    sale.payments?.forEach((salePayment) => {
      lines.push(
        `${salePayment.method.padEnd(15)}: $ ${salePayment.amount
          .toFixed(2)
          .padStart(10)}`,
      );
    });
    lines.push('================================');
    lines.push('    THANK YOU FOR SHOPPING!     ');
    lines.push('================================');

    return lines.join('\n');
  }
}
