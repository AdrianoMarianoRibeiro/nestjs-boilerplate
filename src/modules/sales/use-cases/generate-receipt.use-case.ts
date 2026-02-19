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

    const storeName = currentUser.customerLicense?.name ?? 'LOJA DE ROUPAS';
    const operatorName = sale.user?.name ?? 'Operador';
    const customerName = sale.customer?.name ?? 'Consumidor Final';
    const saleDate = sale.createdAt.toLocaleDateString('pt-BR');
    const saleTime = sale.createdAt.toLocaleTimeString('pt-BR');

    const lines: string[] = [];
    lines.push('================================');
    lines.push(
      storeName
        .substring(0, 32)
        .padStart(16 + Math.floor(storeName.substring(0, 32).length / 2))
        .padEnd(32),
    );
    lines.push('================================');
    lines.push(`Data: ${saleDate} ${saleTime}`);
    lines.push(`Venda: ${sale.uuid.substring(0, 8)}`);
    lines.push(`Operador: ${operatorName}`);
    lines.push(`Cliente: ${customerName}`);
    lines.push('--------------------------------');
    lines.push('PRODUTO      QTD   PRECO   TOTAL');

    sale.items?.forEach((saleItem) => {
      const productName = (saleItem.product?.name ?? 'Produto')
        .substring(0, 10)
        .padEnd(10);
      const qty = saleItem.quantity.toString().padStart(5);
      const price = saleItem.price.toFixed(2).padStart(8);
      const total = (saleItem.quantity * saleItem.price).toFixed(2).padStart(8);
      lines.push(`${productName} ${qty} ${price} ${total}`);
    });

    lines.push('--------------------------------');
    lines.push(
      `TOTAL:            R$ ${sale.totalValue.toFixed(2).padStart(9)}`,
    );
    lines.push('--------------------------------');
    lines.push('PAGAMENTOS:');
    sale.payments?.forEach((salePayment) => {
      lines.push(
        `${salePayment.method.padEnd(15)}: R$ ${salePayment.amount
          .toFixed(2)
          .padStart(9)}`,
      );
    });
    lines.push('================================');
    lines.push('    OBRIGADO PELA PREFERENCIA!  ');
    lines.push('================================');

    return lines.join('\n');
  }
}
