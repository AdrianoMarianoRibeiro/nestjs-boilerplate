import { Injectable } from '@nestjs/common';
import { CustomerRepository } from '../repositories/customer.repository';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class DeleteCustomerUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(uuid: string, currentUser: UserEntity): Promise<void> {
    await this.customerRepository.delete(
      uuid,
      currentUser.customerLicenseId ?? undefined,
    );
  }
}
