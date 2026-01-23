import { Injectable } from '@nestjs/common';
import { CustomerRepository } from '../repositories/customer.repository';
import { UpdateCustomerDto } from '../dto/update-customer.dto';
import { CustomerEntity } from '../entities/customer.entity';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class UpdateCustomerUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(
    uuid: string,
    data: UpdateCustomerDto,
    currentUser: UserEntity,
  ): Promise<CustomerEntity> {
    return this.customerRepository.update(
      uuid,
      data,
      currentUser.customerLicenseId ?? undefined,
    );
  }
}
