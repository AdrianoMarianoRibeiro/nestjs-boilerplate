import { CustomerEntity } from '../entities/customer.entity';

export abstract class SearchCustomerMapper {
  static toResponse(customers: CustomerEntity[]) {
    return customers.map((customer) => ({
      uuid: customer.uuid,
      name: customer.name,
      phone: customer.phone,
    }));
  }
}
