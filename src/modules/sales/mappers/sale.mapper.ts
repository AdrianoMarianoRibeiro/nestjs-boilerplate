import { SaleEntity } from '../entities/sale.entity';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export abstract class SaleMapper {
  static toResponse(sale: SaleEntity) {
    const {
      id,
      userId,
      customerId,
      cashierSessionId,
      customerLicenseId,
      deletedAt,
      ...saleResponse
    } = sale;
    void id;
    void userId;
    void customerId;
    void cashierSessionId;
    void customerLicenseId;
    void deletedAt;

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
      const {
        id,
        userId,
        customerId,
        cashierSessionId,
        customerLicenseId,
        deletedAt,
        ...saleResponse
      } = sale;
      void id;
      void userId;
      void customerId;
      void cashierSessionId;
      void customerLicenseId;
      void deletedAt;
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
