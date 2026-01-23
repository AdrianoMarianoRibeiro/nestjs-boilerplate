import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UpdateCustomerLicenseDto } from '../dto/update-customer-license.dto';
import { CustomerLicenseEntity } from '../entities/customer-license.entity';
import { CustomerLicenseRepository } from '../repositories/customer-license.repository';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class UpdateCustomerLicenseUseCase {
  constructor(
    private readonly customerLicenseRepository: CustomerLicenseRepository,
  ) {}

  async execute(
    uuid: string,
    dto: UpdateCustomerLicenseDto,
    currentUser: UserEntity,
  ): Promise<CustomerLicenseEntity> {
    // currentUser is passed for audit purposes (ADMIN only operation)
    void currentUser;

    const customerLicense =
      await this.customerLicenseRepository.findByUuid(uuid);

    const hasCustomerLicense = customerLicense ? true : false;
    if (!hasCustomerLicense) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Licença de cliente não encontrada',
      });
    }

    const updateData: Partial<{
      name: string;
      document: string;
    }> = {};

    const hasName = dto.name ? true : false;
    if (hasName) {
      updateData.name = dto.name;
    }

    const hasDocument = dto.document ? true : false;
    if (hasDocument) {
      updateData.document = dto.document;
    }

    return this.customerLicenseRepository.update(uuid, updateData);
  }
}
