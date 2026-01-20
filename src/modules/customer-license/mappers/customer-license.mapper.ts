import { HateoasUtil } from '../../../common/utils/hateoas.util';
import { CustomerLicenseEntity } from '../entities/customer-license.entity';

export abstract class CustomerLicenseMapper {
  static toResponse(customerLicense: CustomerLicenseEntity) {
    const { id, users, ...customerLicenseResponse } = customerLicense;
    void id;
    void users;
    return HateoasUtil.format(customerLicenseResponse, [
      {
        rel: 'self',
        href: `/customer-licenses/${customerLicense.uuid}`,
        method: 'GET',
        description: 'Visualizar licença do cliente',
      },
      {
        rel: 'update',
        href: `/customer-licenses/${customerLicense.uuid}`,
        method: 'PUT',
        description: 'Atualizar licença do cliente',
      },
      {
        rel: 'delete',
        href: `/customer-licenses/${customerLicense.uuid}`,
        method: 'DELETE',
        description: 'Deletar licença do cliente',
      },
    ]);
  }

  static toCollectionResponse(customerLicenses: CustomerLicenseEntity[]) {
    const formattedCustomerLicenses = customerLicenses.map(
      (customerLicense) => {
        const { id, users, ...customerLicenseResponse } = customerLicense;
        void id;
        void users;
        return customerLicenseResponse;
      },
    );
    return HateoasUtil.format(formattedCustomerLicenses, []);
  }

  static toLinksDefault() {
    return HateoasUtil.format({}, [
      {
        rel: 'create',
        href: `/customer-licenses`,
        method: 'POST',
        description: 'Criar nova licença de cliente',
      },
    ]);
  }
}
