import { Injectable } from '@nestjs/common';
import { CreateCustomerLicenseDto } from '../dto/create-customer-license.dto';
import { CustomerLicenseEntity } from '../entities/customer-license.entity';
import { CustomerLicenseRepository } from '../repositories/customer-license.repository';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class CreateCustomerLicenseUseCase {
  constructor(
    private readonly customerLicenseRepository: CustomerLicenseRepository,
  ) {}

  async execute(
    dto: CreateCustomerLicenseDto,
    currentUser: UserEntity,
  ): Promise<CustomerLicenseEntity> {
    // currentUser is passed for audit purposes (ADMIN only operation)
    void currentUser;
    return this.customerLicenseRepository.create({
      name: dto.name,
      document: dto.document,
    });
  }
}
