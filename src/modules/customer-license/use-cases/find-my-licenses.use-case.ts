import { Injectable } from '@nestjs/common';
import { CustomerLicenseEntity } from '../entities/customer-license.entity';
import { CustomerLicenseRepository } from '../repositories/customer-license.repository';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class FindMyLicensesUseCase {
  constructor(
    private readonly customerLicenseRepository: CustomerLicenseRepository,
  ) {}

  async execute(currentUser: UserEntity): Promise<CustomerLicenseEntity[]> {
    return this.customerLicenseRepository.findManyByUserUuid(currentUser.uuid);
  }
}
