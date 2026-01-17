import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomerRepository } from '../repositories/customer.repository';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { CustomerEntity } from '../entities/customer.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';

@Injectable()
export class CreateCustomerUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(dto: CreateCustomerDto): Promise<CustomerEntity> {
    if (dto.cpf) {
      const existingCustomer = await this.customerRepository.findByCpf(dto.cpf);
      if (existingCustomer) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.CONFLICT,
          data: 'Cliente com este CPF já existe',
        });
      }
    }
    return this.customerRepository.create(dto);
  }
}
