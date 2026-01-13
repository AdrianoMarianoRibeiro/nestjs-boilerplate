import { Injectable, NotFoundException } from '@nestjs/common';
import { SaleRepository } from '../repositories/sale.repository';

@Injectable()
export class GenerateReceiptUseCase {
  constructor(private readonly saleRepository: SaleRepository) {}

  async execute(saleUuid: string): Promise<string> {
    const sale = await this.saleRepository.findByUuid(saleUuid);
    if (!sale) {
      throw new NotFoundException('Sale not found');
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

    sale.items.forEach((item) => {
      // In a real app we'd need the product name here,
      // which might require including it in the repository query
      const name = 'Item'.padEnd(10);
      const qty = item.quantity.toString().padStart(5);
      const price = item.price.toFixed(2).padStart(8);
      const total = (item.quantity * item.price).toFixed(2).padStart(8);
      lines.push(`${name} ${qty} ${price} ${total}`);
    });

    lines.push('--------------------------------');
    lines.push(
      `TOTAL:            $ ${sale.totalValue.toFixed(2).padStart(10)}`,
    );
    lines.push('--------------------------------');
    lines.push('PAYMENTS:');
    sale.payments.forEach((p) => {
      lines.push(
        `${p.method.padEnd(15)}: $ ${p.amount.toFixed(2).padStart(10)}`,
      );
    });
    lines.push('================================');
    lines.push('    THANK YOU FOR SHOPPING!     ');
    lines.push('================================');

    return lines.join('\n');
  }
}
