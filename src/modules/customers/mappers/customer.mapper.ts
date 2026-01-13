import { CustomerEntity } from '../entities/customer.entity';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export abstract class CustomerMapper {
  static toResponse(customer: CustomerEntity) {
    return HateoasUtil.format(customer, [
      { rel: 'self', href: `/customers/${customer.uuid}`, method: 'GET' },
      { rel: 'update', href: `/customers/${customer.uuid}`, method: 'PUT' },
      { rel: 'delete', href: `/customers/${customer.uuid}`, method: 'DELETE' },
    ]);
  }

  static toCollectionResponse(customers: CustomerEntity[]) {
    return HateoasUtil.formatCollection(customers, [
      { rel: 'self', href: '/customers', method: 'GET' },
      { rel: 'create', href: '/customers', method: 'POST' },
    ]);
  }
}
