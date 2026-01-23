import { CustomerEntity } from '../entities/customer.entity';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export abstract class CustomerMapper {
  static toResponse(customer: CustomerEntity) {
    const { id, customerLicenseId, ...customerResponse } = customer;
    void id;
    void customerLicenseId;
    return HateoasUtil.format(
      {
        ...customerResponse,
        customerLicense: customer.customerLicense,
      },
      [
        {
          rel: 'self',
          href: `/customers/${customer.uuid}`,
          method: 'GET',
          description: 'Detalhes do cliente',
        },
        {
          rel: 'update',
          href: `/customers/${customer.uuid}`,
          method: 'PUT',
          description: 'Atualizar cliente',
        },
        {
          rel: 'delete',
          href: `/customers/${customer.uuid}`,
          method: 'DELETE',
          description: 'Excluir cliente',
        },
      ],
    );
  }

  static toCollectionResponse(customers: CustomerEntity[]) {
    const formattedCustomers = customers.map((customer) => {
      const { id, customerLicenseId, ...customerResponse } = customer;
      void id;
      void customerLicenseId;
      return {
        ...customerResponse,
        customerLicense: customer.customerLicense,
      };
    });
    return HateoasUtil.formatCollection(formattedCustomers, [
      { rel: 'self', href: '/customers', method: 'GET' },
      { rel: 'create', href: '/customers', method: 'POST' },
    ]);
  }

  static toLinksDefault() {
    return HateoasUtil.format({}, [
      {
        rel: 'create',
        href: `/customers`,
        method: 'POST',
        description: 'Criar novo cliente',
      },
    ]);
  }
}
