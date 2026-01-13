import { SaleEntity } from '../entities/sale.entity';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export abstract class SaleMapper {
  static toResponse(sale: SaleEntity) {
    return HateoasUtil.format(sale, [
      { rel: 'self', method: 'GET', href: `/sales/${sale.uuid}` },
      { rel: 'receipt', method: 'GET', href: `/sales/${sale.uuid}/receipt` },
      { rel: 'all', method: 'GET', href: '/sales' },
    ]);
  }

  static toCollectionResponse(sales: SaleEntity[]) {
    const items = sales.map((sale) =>
      HateoasUtil.format(sale, [
        { rel: 'self', method: 'GET', href: `/sales/${sale.uuid}` },
      ]),
    );
    return HateoasUtil.formatCollection(items, [
      { rel: 'create', method: 'POST', href: '/sales' },
    ]);
  }
}
