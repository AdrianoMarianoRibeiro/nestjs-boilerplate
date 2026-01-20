import { Injectable } from '@nestjs/common';
import { CreateCustomerLicenseDto } from '../dto/create-customer-license.dto';
import { CustomerLicenseEntity } from '../entities/customer-license.entity';
import { CustomerLicenseRepository } from '../repositories/customer-license.repository';

@Injectable()
export class CreateCustomerLicenseUseCase {
  constructor(
    private readonly customerLicenseRepository: CustomerLicenseRepository,
  ) {}

  async execute(dto: CreateCustomerLicenseDto): Promise<CustomerLicenseEntity> {
    return this.customerLicenseRepository.create({
      name: dto.name,
      document: dto.document,
    });
  }
}
