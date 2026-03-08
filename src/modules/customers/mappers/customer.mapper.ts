import { HateoasUtil } from '../../../common/utils/hateoas.util';
import { MaskUtil } from '../../../common/utils/mask.util';
import { CustomerEntity } from '../entities/customer.entity';

const KEYS_TO_OMIT = ['id', 'customerLicenseId', 'customerLicense'] as const;

function omitCustomerKeys(
  customer: CustomerEntity,
): Omit<CustomerEntity, (typeof KEYS_TO_OMIT)[number]> {
  const { ...rest } = customer;
  for (const key of KEYS_TO_OMIT) {
    delete (rest as Record<string, unknown>)[key];
  }
  return rest as Omit<CustomerEntity, (typeof KEYS_TO_OMIT)[number]>;
}

function maskPhone(
  value: string | null | undefined,
): string | null | undefined {
  if (value == null || value === '') return value;
  const digits = MaskUtil.remove(value);
  if (digits.length === 11) {
    return MaskUtil.make('(##) #.####-####', digits);
  }
  if (digits.length === 10) {
    return MaskUtil.make('(##) ####-####', digits);
  }
  return value;
}

function maskCpf(value: string | null | undefined): string | null | undefined {
  if (value == null || value === '') return value;
  const digits = MaskUtil.remove(value);
  if (digits.length !== 11) return value;
  return MaskUtil.make('###.###.###-##', digits);
}

function applyMasks(
  response: Record<string, unknown>,
): Record<string, unknown> {
  const result = { ...response };
  const phone = result.phone;
  const cpf = result.cpf;
  if (typeof phone === 'string' || phone === null) {
    result.phone = maskPhone(phone);
  }
  if (typeof cpf === 'string' || cpf === null) {
    result.cpf = maskCpf(cpf);
  }
  return result;
}

export abstract class CustomerMapper {
  static toResponse(customer: CustomerEntity) {
    const customerResponse = omitCustomerKeys(customer);
    const withMasks = applyMasks(
      customerResponse as unknown as Record<string, unknown>,
    );
    return HateoasUtil.format(withMasks, [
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
    ]);
  }

  static toCollectionResponse(customers: CustomerEntity[]) {
    const formattedCustomers = customers.map((customer) => {
      const response = omitCustomerKeys(customer);
      return applyMasks(response as unknown as Record<string, unknown>);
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
