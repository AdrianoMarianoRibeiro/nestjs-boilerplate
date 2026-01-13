import { Injectable, NotFoundException } from '@nestjs/common';
import { CustomerRepository } from '../repositories/customer.repository';
import { CustomerEntity } from '../entities/customer.entity';

@Injectable()
export class FindCustomerByUuidUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(uuid: string): Promise<CustomerEntity> {
    const customer = await this.customerRepository.findByUuid(uuid);
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
    return customer;
  }
}
