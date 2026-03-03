import { SaleEntity } from '../entities/sale.entity';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export abstract class SaleMapper {
  static toResponse(sale: SaleEntity) {
    const saleResponse = {
      uuid: sale.uuid,
      totalValue: sale.totalValue,
      discount: sale.discount,
      status: sale.status,
      createdAt: sale.createdAt,
      updatedAt: sale.updatedAt,
      items:
        sale.items?.map((item) => ({
          uuid: item.uuid,
          saleUuid: sale.uuid,
          quantity: item.quantity,
          price: item.price,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
          product: item.product
            ? {
                uuid: item.product.uuid,
                name: item.product.name,
              }
            : undefined,
        })) ?? [],
      payments:
        sale.payments?.map((payment) => ({
          uuid: payment.uuid,
          saleUuid: sale.uuid,
          method: payment.method,
          amount: payment.amount,
          installments: payment.installments,
          createdAt: payment.createdAt,
          updatedAt: payment.updatedAt,
        })) ?? [],
    };

    const links = [
      { rel: 'self', method: 'GET', href: `/sales/${sale.uuid}` },
      { rel: 'receipt', method: 'GET', href: `/sales/${sale.uuid}/receipt` },
      { rel: 'all', method: 'GET', href: '/sales' },
    ];

    if (sale.debt) {
      links.push({
        rel: 'debt',
        method: 'GET',
        href: `/customer-debts/${sale.debt.uuid}`,
      });
    }

    return HateoasUtil.format(saleResponse, links);
  }

  static toCollectionResponse(sales: SaleEntity[]) {
    const items = sales.map((sale: SaleEntity) => {
      const saleResponse = {
        uuid: sale.uuid,
        totalValue: sale.totalValue,
        status: sale.status,
        createdAt: sale.createdAt,
        updatedAt: sale.updatedAt,
      };

      return HateoasUtil.format(saleResponse, [
        { rel: 'self', method: 'GET', href: `/sales/${sale.uuid}` },
      ]);
    });

    return HateoasUtil.formatCollection(items, [
      { rel: 'create', method: 'POST', href: '/sales' },
    ]);
  }

  static toLinksDefault() {
    return HateoasUtil.format({}, [
      {
        rel: 'create',
        href: `/sales`,
        method: 'POST',
        description: 'Executar nova venda',
      },
    ]);
  }
}
