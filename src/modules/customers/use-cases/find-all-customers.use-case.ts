import { Injectable } from '@nestjs/common';
import { CustomerRepository } from '../repositories/customer.repository';
import { CustomerEntity } from '../entities/customer.entity';
import { QueryDto } from '../../../common/dtos';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class FindAllCustomersUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async executePaginated(
    queryDto: QueryDto,
    currentUser: UserEntity,
  ): Promise<{ customers: CustomerEntity[]; total: number }> {
    const page = queryDto.page || 1;
    const limit = queryDto.limit || 10;
    const skip = (page - 1) * limit;
    const search = queryDto.search;

    const customerLicenseId = currentUser.customerLicenseId ?? undefined;

    const [customers, total] = await Promise.all([
      this.customerRepository.findAllPaginated(
        skip,
        limit,
        search,
        customerLicenseId,
      ),
      this.customerRepository.count(search, customerLicenseId),
    ]);

    return { customers, total };
  }
}
