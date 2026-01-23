import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomerRepository } from '../repositories/customer.repository';
import { CustomerEntity } from '../entities/customer.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class FindCustomerByUuidUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(
    uuid: string,
    currentUser: UserEntity,
  ): Promise<CustomerEntity> {
    const customer = await this.customerRepository.findByUuid(
      uuid,
      currentUser.customerLicenseId ?? undefined,
    );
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
