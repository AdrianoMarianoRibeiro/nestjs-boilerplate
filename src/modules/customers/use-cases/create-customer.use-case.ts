import { ConflictException, Injectable } from '@nestjs/common';
import { CustomerRepository } from '../repositories/customer.repository';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { CustomerEntity } from '../entities/customer.entity';

@Injectable()
export class CreateCustomerUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(dto: CreateCustomerDto): Promise<CustomerEntity> {
    if (dto.cpf) {
      const existingCustomer = await this.customerRepository.findByCpf(dto.cpf);
      if (existingCustomer) {
        throw new ConflictException('Customer with this CPF already exists');
      }
    }
    return this.customerRepository.create(dto);
  }
}
