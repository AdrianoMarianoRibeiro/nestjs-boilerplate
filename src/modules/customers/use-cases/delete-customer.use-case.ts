import { Injectable } from '@nestjs/common';
import { CustomerRepository } from '../repositories/customer.repository';

@Injectable()
export class DeleteCustomerUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(uuid: string): Promise<void> {
    await this.customerRepository.delete(uuid);
  }
}
