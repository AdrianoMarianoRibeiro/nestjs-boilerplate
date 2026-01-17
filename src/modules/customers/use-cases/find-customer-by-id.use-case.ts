import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomerRepository } from '../repositories/customer.repository';
import { CustomerEntity } from '../entities/customer.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';

@Injectable()
export class FindCustomerByUuidUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(uuid: string): Promise<CustomerEntity> {
    const customer = await this.customerRepository.findByUuid(uuid);
    if (!customer) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Cliente não encontrado',
      });
    }
    return customer;
  }
}
