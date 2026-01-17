import { CustomerEntity } from '../entities/customer.entity';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export abstract class CustomerMapper {
  static toResponse(customer: CustomerEntity) {
    const { id, ...customerResponse } = customer;
    void id;
    return HateoasUtil.format(customerResponse, [
      { rel: 'self', href: `/customers/${customer.uuid}`, method: 'GET' },
      { rel: 'update', href: `/customers/${customer.uuid}`, method: 'PUT' },
      { rel: 'delete', href: `/customers/${customer.uuid}`, method: 'DELETE' },
    ]);
  }

  static toCollectionResponse(customers: CustomerEntity[]) {
    const formattedCustomers = customers.map((customer) => {
      const { id, ...customerResponse } = customer;
      void id;
      return customerResponse;
    });
    return HateoasUtil.formatCollection(formattedCustomers, [
      { rel: 'self', href: '/customers', method: 'GET' },
      { rel: 'create', href: '/customers', method: 'POST' },
    ]);
  }
}
